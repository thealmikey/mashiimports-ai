# A · Basic instructions — Host-agent run

**Status:** PARTIAL
**Run mode:** Current host AI agent with no app API key. File operations used the scoped local workspace adapter via the host command tool. No provider API call was made in this run.

## Configuration

**System prompt:** Review the records and summarize follow-up.

**Imagined user interaction:** Review shipment rows and identify what needs follow-up. Tell me if any owner is missing.

**Automated task:** Read all selected context before responding. Produce a concise row-level answer with evidence and unresolved questions.

**Selected files:** company/shipment-rows.csv, company/decision-notes.md

**Tools available:** list_workspace_files, read_file, list_memory_files, read_memory_file

## Agent response

Two shipments need follow-up: Client Alpha has a PVoC document gap and Client Beta is waiting on an invoice. A third shipment has an unresolved owner.

## Run audit

### Inspected

- company/shipment-rows.csv
- company/decision-notes.md

### Actual tool calls and results

### 1. list_workspace_files

- Input: {}
- Result:

  ["company/shipment-rows.csv","company/decision-notes.md"]

### 2. read_file

- Input: {"filename":"shipment-rows.csv"}
- Result:


```text
company/shipment-rows.csv
row_id,client,origin,product,hs_code,status
IMP-001,Client Alpha,China,Treadmill,9506.91,needs PVoC certificate
IMP-002,Client Beta,China,Elliptical,9506.91,awaiting invoice
IMP-003,,UAE,Exercise bike,9506.91,owner unresolved
```

### 3. read_file

- Input: {"filename":"decision-notes.md"}
- Result:


```text
company/decision-notes.md
# Import review notes

- Compare landed-cost assumptions before recommending a supplier.
- Do not infer a client owner from row order or neighboring records.
- Escalate missing owners and unclear documentation as unresolved questions.
- Current statutory rates are not included in this fixture.
```


### Changed

- Source rows/files changed: 0.
- No persistent source records changed.

### Decision

Summarized the statuses but omitted row IDs and did not connect each action to evidence in the response.

### Created

- This run record: agent-exercises/02-instructions/A/workspace/outputs/run-result.md

### Uncertain

The owner of the UAE exercise-bike row is unknown. This concise example makes that gap easy to overlook.

### Stop

Stopped after reading selected files. No edits or artifacts.
