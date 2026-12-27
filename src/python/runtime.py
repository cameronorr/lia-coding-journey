"""Runs a learner's code and records what happened, line by line.

Everything the app shows (Eagle Eye replays, plain-English narration, friendly
errors, pitch puzzles, exercise checks) comes from `run(request)` below.
"""

import ast
import builtins
import difflib
import json
import math
import sys

FILE = "<you>"
MAX_STEPS = 500  # moments kept for replay
MAX_LINES = 200_000  # lines executed before we call it a runaway loop
MAX_OUT = 20_000  # characters of printed output kept


class RunawayLoop(BaseException):
    pass


class Whistle(Exception):
    """The referee stopped a pitch puzzle."""


# --------------------------------------------------------------------------
# The pitch
# --------------------------------------------------------------------------

COLS, ROWS = 9, 5
GOAL_ROWS = (1, 2, 3)
SHOOT_FROM = 6
NAMES = {"M": "mochi", "J": "juno", "B": "bao", "K": "kiwi"}
DIRECTIONS = {"up": (0, -1), "down": (0, 1), "left": (-1, 0), "right": (1, 0)}


class Player:
    def __init__(self, pitch, name, x, y):
        self._pitch, self._name, self._x, self._y = pitch, name, x, y

    x = property(lambda self: self._x)
    y = property(lambda self: self._y)
    name = property(lambda self: self._name.title())
    has_ball = property(lambda self: self._pitch.ball is self)

    @property
    def space(self):
        """How many steps away the nearest rival is."""
        gaps = [max(abs(rx - self._x), abs(ry - self._y)) for rx, ry in self._pitch.rivals]
        return min(gaps, default=9)

    def run(self, direction, steps=1):
        if direction not in DIRECTIONS:
            raise Whistle(
                f'{self.name} doesn\'t know the direction {direction!r}. '
                'Try "up", "down", "left" or "right".'
            )
        if isinstance(steps, bool) or not isinstance(steps, int):
            raise Whistle(f"{self.name} needs a whole number of steps, not {steps!r}.")
        dx, dy = DIRECTIONS[direction]
        for _ in range(steps):
            nx, ny = self._x + dx, self._y + dy
            if not (0 <= nx < COLS and 0 <= ny < ROWS):
                raise Whistle(f"{self.name} ran off the pitch going {direction}.")
            if (nx, ny) in self._pitch.rivals:
                self._pitch.log("bump", self, x=nx, y=ny)
                if self.has_ball:
                    raise Whistle(f"{self.name} ran straight into a rival and lost the ball.")
                raise Whistle(f"{self.name} ran straight into a rival.")
            for mate in self._pitch.players.values():
                if (mate._x, mate._y) == (nx, ny):
                    raise Whistle(f"{self.name} bumped into {mate.name}.")
            self._x, self._y = nx, ny
            self._pitch.log("run", self, x=nx, y=ny)

    def _lane(self, mate):
        """The first rival standing on the line between two players, if any."""
        ax, ay, bx, by = self._x, self._y, mate._x, mate._y
        length2 = (bx - ax) ** 2 + (by - ay) ** 2
        blockers = []
        for rx, ry in self._pitch.rivals:
            t = ((rx - ax) * (bx - ax) + (ry - ay) * (by - ay)) / length2 if length2 else 0
            if 0 < t < 1:
                gap = math.hypot(ax + t * (bx - ax) - rx, ay + t * (by - ay) - ry)
                if gap < 0.45:
                    blockers.append((t, rx, ry))
        return min(blockers, default=None)

    def can_pass_to(self, mate):
        return mate is not self and self._lane(mate) is None

    def pass_to(self, mate):
        if not isinstance(mate, Player):
            raise Whistle(f"{self.name} can only pass to a player, not to {mate!r}.")
        if not self.has_ball:
            raise Whistle(f"{self.name} tried to pass, but doesn't have the ball.")
        if mate is self:
            raise Whistle(f"{self.name} can't pass to themselves.")
        cut = self._lane(mate)
        if cut:
            self._pitch.log("cut", self, x=cut[1], y=cut[2])
            raise Whistle(f"A rival was standing between {self.name} and {mate.name}, and took the pass.")
        self._pitch.ball = mate
        self._pitch.log("pass", mate)

    def rival_ahead(self):
        """Is there a rival on the very next square towards the goal?"""
        return (self._x + 1, self._y) in self._pitch.rivals

    def shoot(self):
        if not self.has_ball:
            raise Whistle(f"{self.name} swung at nothing: the ball is somewhere else.")
        if self._y not in GOAL_ROWS:
            raise Whistle(f"{self.name} is too far to the side. The goal faces the middle three rows.")
        if self._x < SHOOT_FROM:
            raise Whistle(f"{self.name} is too far out. Shots only reach from the shaded zone near the goal.")
        blockers = [rx for rx, ry in self._pitch.rivals if ry == self._y and rx > self._x]
        if blockers:
            self._pitch.log("cut", self, x=min(blockers), y=self._y)
            raise Whistle(f"A rival blocked {self.name}'s shot.")
        self._pitch.scored = True
        self._pitch.log("goal", self)

    def __repr__(self):
        return self.name


class Pitch:
    def __init__(self, rows):
        self.players, self.rivals, self.events, self.scored = {}, set(), [], False
        for y, row in enumerate(rows):
            for x, mark in enumerate(row):
                if mark == "x":
                    self.rivals.add((x, y))
                elif mark in NAMES:
                    self.players[NAMES[mark]] = Player(self, NAMES[mark], x, y)
        self.ball = self.players.get("mochi")

    def log(self, kind, player, **more):
        if not (self.scored and kind != "goal"):
            self.events.append({"t": kind, "who": player._name, **more})


# --------------------------------------------------------------------------
# Turning values into something the app can draw
# --------------------------------------------------------------------------


def show(value, depth=0):
    if value is None:
        return {"t": "none", "v": "None"}
    if isinstance(value, bool):
        return {"t": "bool", "v": repr(value)}
    if isinstance(value, (int, float)):
        return {"t": "num", "v": repr(value)[:40]}
    if isinstance(value, str):
        text = repr(value)
        return {"t": "str", "v": text if len(text) <= 80 else text[:77] + "…'"}
    if isinstance(value, Player):
        return {"t": "player", "v": value.name}
    if depth < 3 and isinstance(value, (list, tuple, set, frozenset)):
        kind = "list" if isinstance(value, list) else "tuple" if isinstance(value, tuple) else "set"
        items = list(value)
        return {
            "t": kind,
            "v": f"{len(items)} item{'' if len(items) == 1 else 's'}",
            "items": [show(item, depth + 1) for item in items[:12]],
            "more": max(0, len(items) - 12),
        }
    if depth < 3 and isinstance(value, dict):
        return {
            "t": "dict",
            "v": f"{len(value)} label{'' if len(value) == 1 else 's'}",
            "items": [[show(k, depth + 1), show(v, depth + 1)] for k, v in list(value.items())[:12]],
            "more": max(0, len(value) - 12),
        }
    if callable(value):
        return {"t": "func", "v": getattr(value, "__name__", "a move")}
    try:
        text = repr(value)
    except Exception:
        text = f"a {type(value).__name__}"
    return {"t": "obj", "v": text[:80]}


def show_vars(scope, hidden):
    found = []
    for name, value in list(scope.items()):
        if name.startswith((".", "_")) or name in hidden and hidden[name] is value:
            continue
        if type(value).__name__ == "module":
            continue
        found.append([name, show(value)])
    return found[:30]


# --------------------------------------------------------------------------
# Recording
# --------------------------------------------------------------------------


class Out:
    def __init__(self):
        self.text = ""

    def write(self, text):
        if len(self.text) < MAX_OUT:
            self.text += str(text)
        return len(str(text))

    def flush(self):
        pass


class Recorder:
    def __init__(self, out, pitch, hidden, keep):
        self.out, self.pitch, self.hidden, self.keep = out, pitch, hidden, keep
        self.steps, self.lines, self.serials, self.unwinding = [], 0, {}, False
        self.next_serial = 0

    def serial(self, frame):
        # Frames can share an id() once one is gone, so remember the frame itself.
        for known, number in self.serials.values():
            if known is frame:
                return number
        self.next_serial += 1
        self.serials[self.next_serial] = (frame, self.next_serial)
        return self.next_serial

    def frames(self, frame):
        stack = []
        while frame is not None:
            if frame.f_code.co_filename == FILE:
                stack.append(frame)
            frame = frame.f_back
        return stack[::-1]

    def snap(self, frame, event, **more):
        if not self.keep or len(self.steps) >= MAX_STEPS:
            return
        stack = self.frames(frame)
        shown = []
        for f in stack:
            name = f.f_code.co_name
            if name == "<module>":
                shown.append({"name": "", "vars": show_vars(f.f_globals, self.hidden)})
            else:
                label = "a quick helper" if name.startswith("<") else name
                shown.append({"name": label, "vars": show_vars(f.f_locals, {})})
        self.steps.append(
            {
                "event": event,
                "line": frame.f_lineno,
                "out": len(self.out.text),
                "ev": len(self.pitch.events) if self.pitch else 0,
                "frame": self.serial(frame),
                "frames": shown,
                **more,
            }
        )

    def trace(self, frame, event, arg):
        if frame.f_code.co_filename != FILE:
            return None
        if event == "line":
            self.unwinding = False
            self.lines += 1
            if self.lines > MAX_LINES:
                raise RunawayLoop()
            self.snap(frame, "line")
        elif event == "exception":
            self.unwinding = True
        elif event == "return":
            if frame.f_code.co_name != "<module>" and not self.unwinding:
                caller = frame.f_back
                back = caller.f_lineno if caller and caller.f_code.co_filename == FILE else None
                self.snap(frame, "return", value=show(arg), back=back)
            self.serials.pop(self.serial(frame), None)
        return self.trace


# --------------------------------------------------------------------------
# Narration: what is this line doing, in plain English?
# --------------------------------------------------------------------------


def statements_by_line(tree):
    table = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.stmt):
            table.setdefault(node.lineno, node)
    spans = [n for n in ast.walk(tree) if isinstance(n, ast.stmt) and not hasattr(n, "body")]
    for node in spans:
        for line in range(node.lineno, (node.end_lineno or node.lineno) + 1):
            table.setdefault(line, node)
    return table


SOURCE = ""  # the code being narrated, so quotes and spacing match what was typed


def code(node):
    typed = ast.get_source_segment(SOURCE, node) if hasattr(node, "end_lineno") else None
    text = (typed or ast.unparse(node)).replace("\n", " ")
    return "`" + (text if len(text) <= 70 else text[:67] + "…") + "`"


class FillIn(ast.NodeTransformer):
    """Swap simple names for their current values: goals > 2 becomes 3 > 2."""

    def __init__(self, values):
        self.values, self.changed = values, False

    def visit_Name(self, node):
        value = self.values.get(node.id)
        if value and value["t"] in ("num", "str", "bool"):
            self.changed = True
            return ast.Name(id=value["v"], ctx=ast.Load())
        return node

    def visit_Attribute(self, node):
        return node

    def visit_Call(self, node):
        return ast.Call(func=node.func, args=[self.visit(a) for a in node.args], keywords=node.keywords)


def fill_in(test, step):
    values = {}
    for frame in (step["frames"][0], step["frames"][-1]):
        values.update({name: value for name, value in frame["vars"]})
    filler = FillIn(values)
    filled = filler.visit(ast.parse(ast.unparse(test), mode="eval").body)
    return f" That's {code(filled)} right now." if filler.changed else ""


def inside(node, line):
    return node.body[0].lineno <= line <= (node.body[-1].end_lineno or node.body[-1].lineno)


def lookup(step, name):
    if step:
        for frame in reversed(step["frames"]):
            for known, value in frame["vars"]:
                if known == name:
                    return value
    return None


def brief(value):
    if value is None:
        return ""
    if value["t"] in ("list", "dict", "set", "tuple"):
        return ("a dictionary" if value["t"] == "dict" else "a " + value["t"]) + " with " + value["v"]
    return "`" + value["v"] + "`"


def calls_own_move(node, own):
    return next(
        (n.func.id for n in ast.walk(node) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in own),
        None,
    )


def narrate(step, later, node, own):
    """`later` is the next moment in this same frame, or None if there isn't one."""
    if step["event"] == "return":
        where = step["frames"][-1]["name"]
        if step["value"]["t"] == "none":
            return f"`{where}` is finished. It has nothing to hand back."
        return f"`{where}` hands back {brief(step['value'])}."
    if node is None:
        return "Run this line."
    went_in = bool(later and later["event"] == "line" and hasattr(node, "body") and inside(node, later["line"]))

    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
        return f"Learn a new move called `{node.name}`. Nothing inside it runs yet."
    if isinstance(node, ast.ClassDef):
        return f"Learn what a `{node.name}` is."
    if isinstance(node, (ast.Import, ast.ImportFrom)):
        names = ", ".join(f"`{a.asname or a.name}`" for a in node.names)
        return f"Bring in {names}, which someone else already wrote."
    if isinstance(node, ast.If):
        return f"Ask: is {code(node.test)}?{fill_in(node.test, step)} " + (
            "Yes, so go inside." if went_in else "No, so skip that part."
        )
    if isinstance(node, ast.While):
        return f"Check again: is {code(node.test)}?{fill_in(node.test, step)} " + (
            "Yes, so go round." if went_in else "No, so the loop is over."
        )
    if isinstance(node, ast.For):
        if not went_in:
            return f"Nothing left in {code(node.iter)}. The loop is over."
        if isinstance(node.target, ast.Name):
            return f"Take the next one from {code(node.iter)}: `{node.target.id}` is now {brief(lookup(later, node.target.id))}."
        return f"Take the next one from {code(node.iter)}."
    if isinstance(node, ast.Return):
        return f"Work out {code(node.value)} and get ready to hand it back." if node.value else "Stop here and go back."
    if isinstance(node, ast.Break):
        return "Leave the loop right now."
    if isinstance(node, ast.Continue):
        return "Skip the rest of this lap and go to the next one."
    if isinstance(node, ast.Pass):
        return "Do nothing. This line is only holding the space."
    if isinstance(node, ast.AugAssign):
        name = ast.unparse(node.target)
        after = brief(lookup(later, name))
        signs = {ast.Add: "add", ast.Sub: "take away", ast.Mult: "multiply by", ast.Div: "divide by"}
        doing = signs.get(type(node.op), "combine with")
        return f"Take `{name}`, {doing} {code(node.value)}, and put the answer back" + (
            f". `{name}` is now {after}." if after else "."
        )
    if isinstance(node, ast.Assign) and len(node.targets) == 1:
        target, value = node.targets[0], node.value
        if isinstance(target, ast.Name):
            name = target.id
            old, after = lookup({"frames": step["frames"][-1:]}, name), brief(lookup(later, name))
            helper = calls_own_move(value, own)
            if helper:
                return f"Pass to `{helper}` and wait. Whatever comes back gets the name `{name}`."
            if isinstance(value, ast.Constant):
                return f"{'Swap what `' + name + '` holds for' if old else 'Give the name `' + name + '` to'} {code(value)}."
            return f"Work out {code(value)}" + (f" (it's {after})" if after else "") + f" and call it `{name}`."
        if isinstance(target, ast.Subscript):
            return f"Put {code(value)} into {code(target)}."
    if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
        call = node.value
        helper = calls_own_move(call, own)
        if isinstance(call.func, ast.Name) and call.func.id == "print":
            if helper:
                return f"Pass to `{helper}` and wait. Whatever comes back gets printed."
            return "Print " + (", ".join(code(a) for a in call.args) or "an empty line") + "."
        if helper:
            return f"Pass to `{helper}` and wait until it's finished."
        if isinstance(call.func, ast.Attribute) and isinstance(call.func.value, ast.Name):
            who, move = call.func.value.id, call.func.attr
            if move == "append" and call.args:
                return f"Add {code(call.args[0])} to the end of `{who}`."
            held = lookup(step, who)
            name = held["v"] if held and held["t"] == "player" else who.title()
            args = call.args
            if move == "run" and args:
                far = f", {ast.unparse(args[1])} steps" if len(args) > 1 else ""
                return f"{name} runs {ast.unparse(args[0]).strip(chr(39))}{far}."
            if move == "pass_to" and args:
                return f"{name} passes to {ast.unparse(args[0])}."
            if move == "shoot":
                return f"{name} shoots!"
    return f"Run {code(node)}."


def finish_steps(steps, tree):
    table = statements_by_line(tree)
    own = {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
    for i, step in enumerate(steps):
        if step["event"] == "end":
            step["say"] = "That's the end of the program."
            continue
        later = next((s for s in steps[i + 1 :] if s["frame"] == step["frame"]), None)
        node = table.get(step["line"])
        step["say"] = narrate(step, later, node, own)
        step["fork"] = isinstance(node, (ast.If, ast.While, ast.For)) and step["event"] == "line"


# --------------------------------------------------------------------------
# Friendly errors
# --------------------------------------------------------------------------


def explain(error, known):
    kind, text = type(error).__name__, str(error)
    if isinstance(error, Whistle):
        return text
    if isinstance(error, RunawayLoop):
        return "This loop never stopped, so I stopped it. Look for what's supposed to change each time round, and check it really does."
    if isinstance(error, IndentationError):
        if "expected an indented block" in text:
            return "Python expected a line pushed in (four spaces) after the line ending in a colon."
        return "The spaces at the start of this line don't match its neighbors. Lines that belong together line up exactly."
    if isinstance(error, SyntaxError):
        if "expected ':'" in text:
            return "This line needs a colon `:` at the end."
        if "was never closed" in text:
            return "A bracket was opened here and never closed."
        if "unterminated" in text:
            return "Some text was opened with a quote mark and never closed."
        if "Maybe you meant '=='" in text:
            return "One `=` gives something a name. To ask whether two things are equal, use two: `==`."
        return "Python couldn't read this line. Check for a missing quote, bracket, comma or colon, here or on the line just above."
    if isinstance(error, NameError):
        name = getattr(error, "name", None) or (text.split("'") + ["", ""])[1]
        close = difflib.get_close_matches(name, known, 1, 0.7)
        if close:
            return f"Python doesn't know the name `{name}`. Did you mean `{close[0]}`?"
        return f"Python doesn't know the name `{name}` yet. Is it made further down? If it was meant to be text, it needs quote marks."
    if isinstance(error, ZeroDivisionError):
        return "Something was divided by zero, and that has no answer. When could that number be 0?"
    if isinstance(error, IndexError):
        return "You asked for a spot past the end of the list. The first spot is 0, so the last one is the length minus one."
    if isinstance(error, KeyError):
        return f"There's no label {text} in that dictionary. Labels have to match exactly, capitals included."
    if isinstance(error, TypeError):
        if "concatenate" in text or "unsupported operand" in text:
            return "Two different kinds of value were combined, like text and a number. Convert one with `str()` or `int()`, or use an f-string."
        if "positional argument" in text:
            return "This move was called with the wrong number of things in its brackets. Compare the call with its `def` line."
        if "not callable" in text:
            return "Something is being used like a move, with brackets after it, but it's only a value."
        return "That kind of value can't be used this way."
    if isinstance(error, ValueError):
        if "invalid literal" in text:
            return "Python tried to turn some text into a number, but the text isn't one."
        return "The kind of value is right, but this particular value doesn't work here."
    if isinstance(error, AttributeError):
        name = getattr(error, "name", "") or ""
        close = difflib.get_close_matches(name, dir(getattr(error, "obj", None)), 1, 0.6)
        return f"That value has no `{name}`." + (f" Did you mean `{close[0]}`?" if close else "")
    if isinstance(error, ModuleNotFoundError):
        return "That module isn't available here. This app only carries the ones that come with Python."
    if isinstance(error, RecursionError):
        return "A move kept calling itself and never stopped."
    if isinstance(error, EOFError):
        return text
    if isinstance(error, AssertionError):
        return "An `assert` said this should be true, and it wasn't." + (f" It says: {text}" if text else "")
    return "Something went wrong on this line."


def describe_error(error, known):
    line = None
    if isinstance(error, SyntaxError):
        line = error.lineno
    else:
        tb = error.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == FILE:
                line = tb.tb_lineno
            tb = tb.tb_next
    whistle = isinstance(error, Whistle)
    raw = "" if whistle or isinstance(error, RunawayLoop) else f"{type(error).__name__}: {getattr(error, 'msg', None) or error}"
    return {"kind": type(error).__name__, "line": line, "raw": raw, "say": explain(error, known)}


# --------------------------------------------------------------------------
# Playing code
# --------------------------------------------------------------------------


def play(tree, inputs=(), rows=None, keep=True):
    """Run once. Returns (namespace, printed text, steps, error, pitch)."""
    out, pitch, waiting = Out(), Pitch(rows) if rows else None, list(inputs)

    def ask(prompt=""):
        out.write(prompt)
        if not waiting:
            raise EOFError("The program asked a question with `input()`, but there was no answer waiting. Add one under Answers.")
        answer = str(waiting.pop(0))
        out.write(answer + "\n")
        return answer

    base = {"__name__": "__main__", "__builtins__": builtins, "input": ask}
    if pitch:
        base.update(pitch.players)
        base["squad"] = [p for name, p in pitch.players.items() if name != "mochi"]
    space, recorder = dict(base), Recorder(out, pitch, base, keep)
    error, old_out = None, sys.stdout
    sys.stdout = out
    try:
        compiled = compile(tree, FILE, "exec")
        sys.settrace(recorder.trace)
        try:
            exec(compiled, space)
        finally:
            sys.settrace(None)
    except SystemExit:
        pass
    except BaseException as caught:
        error = caught
    finally:
        sys.stdout = old_out
    if keep and not error and len(recorder.steps) < MAX_STEPS:
        recorder.steps.append(
            {
                "event": "end",
                "line": 0,
                "out": len(out.text),
                "ev": len(pitch.events) if pitch else 0,
                "frame": 1,
                "frames": [{"name": "", "vars": show_vars(space, base)}],
            }
        )
    return space, out.text, recorder.steps, error, pitch


def tidy(text):
    return "\n".join(line.rstrip() for line in text.strip().splitlines())


def swap(tree, changes):
    """Give top-level names new starting values, to try the code on another day."""
    tree = ast.parse(ast.unparse(tree))
    left = dict(changes)
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            name = node.targets[0].id
            if name in left:
                node.value = ast.parse(repr(left.pop(name)), mode="eval").body
    return ast.fix_missing_locations(tree), list(left)


NODES = {"for": ast.For, "while": ast.While, "if": ast.If, "def": ast.FunctionDef, "return": ast.Return, "assert": ast.Assert}


def check(request, tree, space, printed):
    """None when everything is right, otherwise a sentence saying what isn't."""
    for word, message in (request.get("uses") or {}).items():
        if not any(isinstance(n, NODES[word]) for n in ast.walk(tree)):
            return message
    expected = request.get("out")
    if expected is not None and tidy(printed) != tidy(expected):
        return f"Close! I was hoping to see:\n{tidy(expected)}"
    if request.get("check"):
        quiet, old_out = Out(), sys.stdout
        checker = compile(request["check"], "<check>", "exec")
        watch = Recorder(quiet, None, {}, False)
        sys.stdout = quiet
        try:
            sys.settrace(watch.trace)
            try:
                exec(checker, {**space, "out": tidy(printed), "src": request["code"]})
            finally:
                sys.settrace(None)
        except AssertionError as wrong:
            in_yours = describe_error(wrong, [])["line"]
            return str(wrong) if not in_yours else "One of your own asserts stopped the code."
        except NameError as missing:
            if describe_error(missing, [])["line"] is None:
                return f"I was looking for something called `{missing.name}`. Is it there, spelled exactly like that?"
            return "When I tried it with other values: " + explain(missing, [])
        except BaseException as broken:
            return "When I tried it with other values, it stopped. " + explain(broken, [])
        finally:
            sys.stdout = old_out
    for case in request.get("cases") or []:
        changed, missing = swap(tree, case["set"])
        if missing:
            return f"Keep a line near the top that sets `{missing[0]}`. I change it to test your code."
        _, said, _, error, _ = play(changed, keep=False)
        when = " and ".join(f"`{k} = {v!r}`" for k, v in case["set"].items())
        if error:
            return f"It works with these numbers, but with {when} it stops: {explain(error, [])}"
        if tidy(said) != tidy(case["out"]):
            return f"It works with these values. But with {when} I was hoping for:\n{tidy(case['out'])}\nand got:\n{tidy(said) or '(nothing)'}"
    return None


def run(request):
    global SOURCE
    SOURCE = source = request["code"]
    try:
        tree = ast.parse(source, FILE)
    except SyntaxError as broken:
        return {"runs": [{"steps": [], "out": "", "error": describe_error(broken, []), "events": [], "ok": False}], "ok": False, "feedback": None}

    runs, feedback = [], None
    for rows in request.get("matches") or [None]:
        space, printed, steps, error, pitch = play(tree, request.get("inputs") or (), rows)
        finish_steps(steps, tree)
        problem = describe_error(error, [n for n in space if not n.startswith("_")] + dir(builtins)) if error else None
        caught = bool(request.get("shouldCatch")) and isinstance(error, AssertionError)
        ok = (error is None or caught) and (pitch is None or pitch.scored)
        runs.append(
            {
                "steps": steps,
                "out": printed,
                "error": problem,
                "events": pitch.events if pitch else [],
                "ok": ok,
                "cut": len(steps) >= MAX_STEPS,
            }
        )
        if pitch and not error and not pitch.scored:
            feedback = feedback or "The code finished, but nobody scored."
    ok = all(r["ok"] for r in runs)
    if ok:
        feedback = check(request, tree, space, printed)
        ok = feedback is None
    return {"runs": runs, "ok": ok, "feedback": feedback}


def run_json(text):
    return json.dumps(run(json.loads(text)))
