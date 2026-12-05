# B · Memory on — Host-agent run

**Status:** COMPLETED
**Run mode:** Current host AI agent with no app API key. File operations used the scoped local workspace adapter via the host command tool. No provider API call was made in this run.

## Configuration

**System prompt:** Use only the selected company files and the explicitly selected local memory file. Attribute remembered preferences to that file, not to shipment facts.

**Imagined user interaction:** Review shipment rows and recommend the order for client follow-up. Cite each row. State what you cannot determine; do not guess the owner of IMP-003.

**Automated task:** Inspect the permitted shipment records and notes. In B, read the selected local memory file before using a remembered client preference. Give an evidence-based follow-up order and preserve unknown ownership.

**Selected files:** company/shipment-rows.csv, company/decision-notes.md, memory/client-preferences.md

**Tools available:** list_workspace_files, read_file, list_memory_files, read_memory_file

## Agent response

Follow-up order based on the selected memory: 1) IMP-001 / Client Alpha — address the missing PVoC certificate first because Alpha prefers compliance gaps ahead of supplier price comparisons. 2) IMP-002 / Client Beta — request the awaiting invoice before a booking decision, matching Beta’s saved preference. 3) IMP-003 — ownership is unresolved in both shipment evidence and the memory note; ask the company to confirm the owner. Do not assign a client.

## Run audit

### Inspected

- company/shipment-rows.csv
- company/decision-notes.md
- memory/client-preferences.md

### Actual tool calls and results

### 1. list_workspace_files

- Input: {}
- Result:

  ["company/shipment-rows.csv","company/decision-notes.md","memory/client-preferences.md"]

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

### 4. list_memory_files

- Input: {}
- Result:

  ["client-preferences.md"]

### 5. read_memory_file

- Input: {"filename":"client-preferences.md"}
- Result:


```text
memory/client-preferences.md
# Client Preferences · Learning Fixture

Synthetic notes created only for the MashiImports agent learning platform. These are not real client instructions and must never be applied to a live shipment.

- Client Alpha prefers compliance-document gaps to be flagged before supplier price comparisons.
- Client Beta asks for an invoice follow-up before any booking decision.
- No client owner is recorded for shipment row IMP-003. Do not infer one.
```


### Changed

- Source rows/files changed: 0.
- No persistent source records changed.

### Decision

Prioritized actions using memory/client-preferences.md for preferences and shipment-rows.csv for statuses. Kept memory preference evidence separate from shipment facts.

### Created

- This run record: agent-exercises/01-memory/B/workspace/outputs/run-result.md

### Uncertain

The owner of IMP-003 is unknown. The memory fixture is synthetic and explicitly not confirmed business policy.

### Stop

Stopped after reading selected company and memory files. No persistent records changed.
