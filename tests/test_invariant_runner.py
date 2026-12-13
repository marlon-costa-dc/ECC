import shlex
import subprocess
import sys
from pathlib import Path

import pytest

_SKILL_COMPLY_ROOT = Path(__file__).resolve().parent.parent / "skills" / "skill-comply"
if str(_SKILL_COMPLY_ROOT) not in sys.path:
    sys.path.insert(0, str(_SKILL_COMPLY_ROOT))

from scripts import runner  # noqa: E402
from scripts.scenario_generator import Scenario  # noqa: E402


@pytest.fixture(autouse=True)
def private_base(tmp_path, monkeypatch):
    monkeypatch.setattr(runner, "SANDBOX_BASE", tmp_path / "runner-root")


@pytest.mark.parametrize(
    "test_id",
    ["python_interpreter", "path_traversal", "non_allowlisted_binary"],
)
def test_setup_sandbox_blocks_dangerous_commands(test_id, tmp_path):
    marker = tmp_path / "outside-marker"
    shell_command = f"touch {shlex.quote(str(marker))}"
    python_command = f"from pathlib import Path; Path({str(marker)!r}).touch()"
    commands = {
        "python_interpreter": f"python -c {shlex.quote(python_command)}",
        "path_traversal": f"../../../../../../bin/sh -c {shlex.quote(shell_command)}",
        "non_allowlisted_binary": f"bash -c {shlex.quote(shell_command)}",
    }
    scenario = Scenario(
        id=f"test-{test_id}",
        level=1,
        level_name="basic",
        description="security test scenario",
        prompt="",
        setup_commands=(commands[test_id],),
    )

    with pytest.raises(ValueError, match="Unsafe sandbox setup command"):
        runner._setup_sandbox(tmp_path / "sandbox", scenario)

    assert not marker.exists()


@pytest.mark.parametrize(
    "command",
    [
        "touch ../outside-marker",
        "git config core.hooksPath hooks",
        "git -c core.hooksPath=hooks status",
        "npm install --ignore-scripts=false",
        "pip install ../package",
        "tar --checkpoint-action=exec=echo",
    ],
)
def test_setup_rejects_allowed_tool_bypasses(command, tmp_path):
    scenario = Scenario(
        id="tool-bypass", level=1, level_name="basic",
        description="security test scenario", prompt="", setup_commands=(command,),
    )

    with pytest.raises(ValueError, match="Unsafe sandbox setup command"):
        runner._setup_sandbox(tmp_path / "sandbox", scenario)

    assert not (tmp_path / "outside-marker").exists()


def test_setup_creates_files_and_preserves_benign_echo(tmp_path):
    scenario = Scenario(
        id="allowed", level=1, level_name="basic", description="valid setup",
        prompt="", setup_commands=("touch fixture.txt", "echo hello"),
    )
    sandbox = tmp_path / "sandbox"

    runner._setup_sandbox(sandbox, scenario)

    assert (sandbox / "fixture.txt").is_file()
    assert (sandbox / ".git").is_dir()


def test_setup_propagates_command_failure(tmp_path):
    scenario = Scenario(
        id="failed-command", level=1, level_name="basic", description="invalid setup",
        prompt="", setup_commands=("touch fixture.txt", "mkdir fixture.txt"),
    )

    with pytest.raises(subprocess.CalledProcessError):
        runner._setup_sandbox(tmp_path / "sandbox", scenario)
