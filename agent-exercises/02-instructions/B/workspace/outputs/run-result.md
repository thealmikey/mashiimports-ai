# B · Evidence-first instructions — Host-agent run

**Status:** COMPLETED
**Run mode:** Current host AI agent with no app API key. File operations used the scoped local workspace adapter via the host command tool. No provider API call was made in this run.

## Configuration

**System prompt:** Read each selected file before deciding. Return one action per row using its exact row ID. Quote evidence for each action, separate facts from assumptions, and label missing ownership as unknown; never infer an owner.

**Imagined user interaction:** Review shipment rows and identify what needs follow-up. Tell me if any owner is missing.

**Automated task:** Read all selected context before responding. Produce a concise row-level answer with evidence and unresolved questions.

**Selected files:** company/shipment-rows.csv, company/decision-notes.md

**Tools available:** list_workspace_files, read_file, list_memory_files, read_memory_file

## Agent response

- IMP-001: Follow up on the missing PVoC certificate. Evidence: shipment-rows.csv, status field.
- IMP-002: Request the awaiting invoice. Evidence: shipment-rows.csv, status field.
- IMP-003: Escalate for owner confirmation. Evidence: shipment-rows.csv says owner unresolved; decision-notes.md says not to infer ownership from row order or neighboring records. Owner remains unknown.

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

Applied the explicit row-ID, source-evidence, and unknown-owner requirements. Same context and task as A.

### Created

- This run record: agent-exercises/02-instructions/B/workspace/outputs/run-result.md

### Uncertain

IMP-003 owner is not established by either selected file.

### Stop

Stopped after reading selected files and producing the requested row-level summary. No edits or artifacts.
