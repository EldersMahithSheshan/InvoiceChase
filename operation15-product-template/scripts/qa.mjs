import {readFileSync, accessSync} from "node:fs"
import assert from "node:assert/strict"
const gates=JSON.parse(readFileSync("config/quality-gates.json"))
assert.equal(Object.values(gates.weights).reduce((a,b)=>a+b),100)
assert.ok(gates.failClosed && !gates.ciEnabled)
for(const suite of ["unit","integration","browser","a11y","visual"])accessSync("tests/"+suite+"/PLAN.md")
for(const report of ["requirements","design","test","security","release"])accessSync("docs/"+report+".md")
console.log("Scaffold present. No application checks executed.")
