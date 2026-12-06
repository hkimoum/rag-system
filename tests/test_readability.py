import ast
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "src" / "rag_system"
ALLOWED_SHORT_NAMES = {"i", "j", "x", "y", "_"}
BANNED_VAGUE_NAMES = {"data", "item", "items", "result", "info", "obj", "val", "tmp", "res", "ctx", "cfg", "msg", "resp", "req"}
MAX_FUNCTION_LINES = 60
MAX_PARAMETERS = 5


def python_files() -> list[Path]:
    return [path for path in SRC.rglob("*.py") if "__pycache__" not in path.parts]


def readability_violations() -> list[str]:
    found = []
    for path in python_files():
        relative = path.relative_to(SRC).as_posix()
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            where = f"{relative}:{getattr(node, 'lineno', 0)}"
            if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
                if len(node.id) == 1 and node.id not in ALLOWED_SHORT_NAMES:
                    found.append(f"{where} single-letter name {node.id}")
                if node.id in BANNED_VAGUE_NAMES:
                    found.append(f"{where} vague name {node.id}")
            if isinstance(node, ast.arg) and len(node.arg) == 1 and node.arg not in ALLOWED_SHORT_NAMES:
                found.append(f"{where} single-letter parameter {node.arg}")
            if isinstance(node, ast.IfExp) and any(isinstance(branch, ast.IfExp) for branch in (node.body, node.orelse)):
                found.append(f"{where} nested ternary")
            if isinstance(node, ast.NamedExpr):
                found.append(f"{where} walrus operator")
            if isinstance(node, ast.ListComp | ast.SetComp | ast.DictComp | ast.GeneratorExp):
                condition_count = sum(len(generator.ifs) for generator in node.generators)
                if len(node.generators) > 1 or condition_count > 1:
                    found.append(f"{where} comprehension with several for/if clauses")
            if isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
                length = node.end_lineno - node.lineno + 1
                if length > MAX_FUNCTION_LINES:
                    found.append(f"{where} {node.name} is {length} lines")
                parameter_count = len(node.args.args) + len(node.args.kwonlyargs)
                if parameter_count > MAX_PARAMETERS:
                    found.append(f"{where} {node.name} has {parameter_count} parameters")
    return found


def test_code_is_human_readable() -> None:
    assert readability_violations() == []


def test_no_private_helpers_outside_utils() -> None:
    offenders = [
        f"{path.relative_to(SRC).as_posix()}:{node.name}"
        for path in python_files()
        if "utils" not in path.relative_to(SRC).parts
        for node in ast.parse(path.read_text(encoding="utf-8")).body
        if isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef) and node.name.startswith("_")
    ]
    assert offenders == []
