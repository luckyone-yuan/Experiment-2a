from pathlib import Path
import re
from psychopy.experiment import Experiment
from psychopy.experiment.components.code import CodeComponent

HERE=Path(__file__).resolve().parent
exp=Experiment()
exp.settings.params['expName'].val='study2a'
exp.settings.params['Experiment info'].val="{'participant': '', 'session': '001'}"
exp.settings.params['Show info dlg'].val=False
exp.settings.params['Full-screen window'].val=True
exp.settings.params['Units'].val='height'
exp.settings.params['Use version'].val='2026.2.4'
exp.settings.params['exportHTML'].val='on save'
for key in ('Save csv file','Save excel file','Save hdf5 file','Save log file','Save psydat file','Save wide csv file'):
    if key in exp.settings.params: exp.settings.params[key].val=False
routine=exp.addRoutine('study2aOnline')
comp=CodeComponent(exp,'study2aOnline',name='study2aRuntime')
comp.params['Code Type'].val='Both'
comp.params['Begin Experiment'].val='# Online execution is defined in the PsychoJS code section.'
comp.params['Begin JS Experiment'].val='window.study2aInit(psychoJS, visual, util);'
comp.params['Each Frame'].val='pass'
comp.params['Each JS Frame'].val='window.study2aFrame();'
routine.append(comp)
exp.flow.addRoutine(routine,0)
psyexp=HERE/'study2a.psyexp'
exp.saveToXML(str(psyexp))
js=exp.writeScript(expPath=str(psyexp),target='PsychoJS')
# PsychoPy 2026.2.4 currently emits an unconditional participant info dialog.
# This study collects ID and phone in its own validated entry screen instead.
pattern=(r"psychoJS\.schedule\(psychoJS\.gui\.DlgFromDict\(\{[\s\S]*?\}\)\);\n\n"
         r"const flowScheduler = new Scheduler\(psychoJS\);\n"
         r"const dialogCancelScheduler = new Scheduler\(psychoJS\);\n"
         r"psychoJS\.scheduleCondition\([\s\S]*?dialogCancelScheduler\);\n")
js,n=re.subn(pattern,"const flowScheduler = new Scheduler(psychoJS);\nconst dialogCancelScheduler = new Scheduler(psychoJS);\npsychoJS.schedule(flowScheduler);\n",js,count=1)
if n!=1: raise RuntimeError('Could not remove the generated PsychoJS info dialog')
js=js.replace('window.study2aFrame();', 'window.study2aFrame();\n    if (!window.study2aFinished) return Scheduler.Event.FLIP_REPEAT;', 1)
js=js.replace("color: new util.Color([0,0,0]),","color: new util.Color('#F7F9FC'),")
js=js.replace("./lib/psychojs-2026.2.4.js","https://lib.pavlovia.org/psychojs-2026.2.4.js")
(HERE/'study2a.js').write_text(js,encoding='utf-8')
# Use a self-hosted PsychoJS runtime, styles and task runtime; avoid CDN dependencies for the experiment engine.
html='''<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>实验 2a</title><link rel="stylesheet" href="https://lib.pavlovia.org/psychojs-2026.2.4.css"><link rel="stylesheet" href="./style.css"></head><body><div id="root"></div><div id="study-ui"></div><script src="./study2a_runtime.js"></script><script type="module" src="./study2a.js"></script></body></html>\n'''
(HERE/'index.html').write_text(html,encoding='utf-8')
