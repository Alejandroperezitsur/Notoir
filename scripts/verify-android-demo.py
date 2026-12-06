from pathlib import Path
import re
import subprocess
import time
from xml.etree import ElementTree as ET

def adb(*args):
    return subprocess.check_output(["adb", *args], text=True, timeout=30).strip()

def control(label, *, tap=False, attr=None, timeout=30):
    deadline = time.monotonic() + timeout
    visible = []
    while time.monotonic() < deadline:
        try:
            adb("shell", "uiautomator", "dump", "/sdcard/demo-ui.xml")
            nodes = ET.fromstring(adb("shell", "cat", "/sdcard/demo-ui.xml")).iter("node")
            visible = []
            for node in nodes:
                values = [node.get(attr, "")] if attr else [node.get("text",""), node.get("content-desc",""), node.get("resource-id","").split("/")[-1]]
                visible += [v for v in values if v]
                if label not in values: continue
                x1, y1, x2, y2 = map(int, re.findall(r"-?\d+", node.get("bounds","")))
                if x2 <= x1 or y2 <= y1: continue
                if tap: adb("shell", "input", "tap", str((x1+x2)//2), str((y1+y2)//2))
                return
        except (ET.ParseError, subprocess.SubprocessError):
            pass
        time.sleep(0.4)
    raise AssertionError(f"{label!r} missing. Visible controls: {visible}")

def click(label):
    control(label, tap=True)

def capture(name):
    folder = Path("demo-captures")
    folder.mkdir(exist_ok=True)
    with (folder / (name + ".png")).open("wb") as out:
        subprocess.run(["adb","exec-out","screencap","-p"], stdout=out, check=True)

apk = next(Path("app/build/outputs/apk/debug").glob("*.apk"))
adb("install", str(apk))

package = "com.example.notesapp_apv_czg"
def launch():
    adb("shell","am","start","-n",package+"/.MainActivity")

def grant():
    sdk=int(adb("shell","getprop","ro.build.version.sdk"))
    if sdk>=33:
        adb("shell","pm","grant",package,"android.permission.POST_NOTIFICATIONS")
    # The emulator contains only synthetic test data.
    for perm in ("CAMERA","RECORD_AUDIO","READ_MEDIA_IMAGES","READ_MEDIA_AUDIO","READ_MEDIA_VIDEO"):
        subprocess.run(["adb","shell","pm","grant",package,"android.permission."+perm],capture_output=True)

grant()
launch()
click("New note/task")
control("android.widget.EditText",tap=True,attr="class")
adb("shell","input","text","DemoNote")
click("Save")
click("DemoNote")
click("Edit")
control("android.widget.EditText",tap=True,attr="class")
adb("shell","input","keyevent","KEYCODE_MOVE_END")
adb("shell","input","text","Edited")
click("Save")
try: control("Respaldos de notas",timeout=3)
except AssertionError: adb("shell","input","keyevent","BACK")
click("Respaldos de notas")
click("Exportar notas sin bloqueo")
control("button1",tap=True)
time.sleep(2)
# The system picker chooses Downloads by default on the AOSP emulator.
backup=adb("shell","find","/sdcard/Download","-name","notas.jsonl").strip()
assert backup.endswith("notas.jsonl"), "No se creó el respaldo"
adb("pull",backup,"saved-notes.jsonl")
assert "DemoNoteEdited" in Path("saved-notes.jsonl").read_text()
adb("uninstall",package)
adb("install",str(apk))
grant()
launch()
click("Respaldos de notas")
click("Restaurar notas")
click("notas.jsonl")
control("DemoNoteEdited")
capture("nota-restaurada")
Path("invalido.jsonl").write_text(Path("saved-notes.jsonl").read_text()+"{broken")
adb("push","invalido.jsonl","/sdcard/Download/invalido.jsonl")
click("Respaldos de notas")
click("Restaurar notas")
click("invalido.jsonl")
control("DemoNoteEdited")
print("Exportación y restauración verificadas en la instalación nueva")
