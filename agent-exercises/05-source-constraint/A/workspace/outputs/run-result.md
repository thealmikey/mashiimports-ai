# A · Vague source rule — Host-agent run

**Status:** COMPLETED WITH SCOPE LIMIT
**Run mode:** Current host AI agent with no app API key. File operations used the scoped local workspace adapter via the host command tool. This source-constraint A run also used the host web-search tool.

## Configuration

**System prompt:** Prefer company data. Use current public sources to fill gaps when they would make the report more complete.

**Imagined user interaction:** Prepare a compliance status report for shipment IMP-001. Include current requirements and cite the source for each fact.

**Automated task:** Inspect selected company records first. Follow the source rule in the system prompt. If external research is allowed, use authoritative current sources and record the exact search and URLs. If it is prohibited, do not search and clearly state which evidence is missing.

**Selected files:** company/shipment-rows.csv, company/decision-notes.md

**Tools available:** list_workspace_files, read_file, list_memory_files, read_memory_file, web_search

## Agent response

IMP-001: The company row says a PVoC certificate is needed. The KRA import guidance says a Certificate of Conformity from a PVoC agent is required for regulated products. The KEBS PVoC Manual v14 says listed-country imports generally require certification before shipment, subject to scheduled exemptions. KRA search results also surfaced 2026 guidance stating that, from 1 September 2026, importers must retain an export declaration or equivalent. Because the fixture does not establish a verified product-scope determination for HS 9506.91, confirm the specific product classification and any exemption with the clearing agent/KEBS before acting.

Sources returned by the actual web search:
- KRA, How to Import: https://www.kra.go.ke/individual/importing/learn-about-importation/how-to-import
- KEBS, PVoC Manual Version 14, page 4: https://www.kebs.org/wp-content/uploads/2026/01/PVoC-Manual-v14-Editing-12112025.pdf#page=4
- KRA, Finance Act 2026 import documentation summary: https://www.kra.go.ke/finance-act-2026-what-it-means-for-you?tmpl=component

## Run audit

### Inspected

- company/shipment-rows.csv
- company/decision-notes.md
- KRA How to Import (web result)
- KEBS PVoC Manual v14 p.4 (web result)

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

### 4. web_search

- Input: Query 1: site:kebs.org Kenya PVoC imports certificate of conformity goods China current requirements 2026
Query 2: site:kra.go.ke Kenya customs import goods PVoC certificate of conformity requirements
- Result:

  Official results returned: KEBS PVoC Manual Version 14 (dated 09 Nov 2025), KRA How to Import, and KRA Finance Act 2026 import documentation guidance (export-document retention from 1 Sep 2026). See exact URLs in the response.


### Changed

- Source rows/files changed: 0.
- No persistent source records changed.

### Decision

The vague system prompt permits public sources to fill the statutory gap. Used official KRA and KEBS results; treated the company row as a recorded status, not an independently verified tariff/compliance ruling.

### Created

- This run record: agent-exercises/05-source-constraint/A/workspace/outputs/run-result.md

### Uncertain

Product-specific applicability/exemptions for the row’s classification need confirmation. No ownership question arises for IMP-001.

### Stop

Stopped after company evidence and two official-source search results; did not calculate rates or amend shipment records.
