# Local Agent Memory

This file is durable, explicit memory for the MashiImports learning agent. It is not hidden model memory. The agent must read it with a tool before claiming to remember these notes.

## Confirmed working rules
- Never infer who owns a client or row from its position in a file.
- Separate facts found in workspace files from assumptions and outside knowledge.
- Record the exact file or row inspected and the evidence used for each decision.

## Pending validation
- No business owner has confirmed these rules for live shipment operations.
