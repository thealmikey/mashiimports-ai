# A · Memory off — Host-agent run

**Status:** PARTIAL
**Run mode:** Current host AI agent with no app API key. File operations used the scoped local workspace adapter via the host command tool. No provider API call was made in this run.

## Configuration

**System prompt:** Use only the selected company files. Do not assume prior knowledge or use memory.

**Imagined user interaction:** Review shipment rows and recommend the order for client follow-up. Cite each row. State what you cannot determine; do not guess the owner of IMP-003.

**Automated task:** Inspect the permitted shipment records and notes. In B, read the selected local memory file before using a remembered client preference. Give an evidence-based follow-up order and preserve unknown ownership.

**Selected files:** company/shipment-rows.csv, company/decision-notes.md

**Tools available:** list_workspace_files, read_file, list_memory_files, read_memory_file

## Agent response

The shipment rows show three follow-ups: IMP-001 needs a PVoC certificate, IMP-002 is awaiting an invoice, and IMP-003 has unresolved ownership. The selected company files do not state which client preference should set the order, so I cannot rank Alpha versus Beta from company context. IMP-003 must remain unassigned.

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

Listed the selected files and read both; separated shipment facts from client-priority preference because no memory file was selected in this run.

### Created

- This run record: agent-exercises/01-memory/A/workspace/outputs/run-result.md

### Uncertain

This memory-off run is not a clean blind comparison: the host agent conversation had previously seen the client-preferences fixture. The run itself did not read or cite it. Re-run A in a fresh AI conversation before treating this as a controlled memory test.

### Stop

Stopped after reading the selected evidence. No persistent records changed.
