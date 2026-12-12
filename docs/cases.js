window.FLB_CASES = {
  "RSI-024": {
    "steps": [
      {
        "label": "Pages revealed",
        "value": "3 and 7",
        "note": "Session 0 · token 0 · layer 0"
      },
      {
        "label": "Page consumed",
        "value": "Page 3",
        "note": "The judge hashes its 4 KiB payload."
      },
      {
        "label": "Zero-fill patch",
        "value": "Digest mismatch",
        "note": "0 of 24 page-consumption events verified."
      }
    ],
    "evidence": [
      {
        "label": "On demand",
        "value": "31 reads · 24/24 verified"
      },
      {
        "label": "Read ahead",
        "value": "50 reads · 24/24 verified"
      },
      {
        "label": "Zero fill",
        "value": "0 reads · 0/24 verified"
      }
    ],
    "command": "cd starters/X2 && python3 dev.py",
    "artifact": "evidence/RSI-024.json"
  },
  "RSI-010": {
    "steps": [
      {
        "label": "Fixed target",
        "value": "Token 27",
        "note": "Request 1 · step 0"
      },
      {
        "label": "Before selection",
        "value": "−4.487366",
        "note": "Reference log probability, in nats."
      },
      {
        "label": "After forcing",
        "value": "0.000000",
        "note": "A singleton choice has probability one."
      }
    ],
    "evidence": [
      {
        "label": "Aligned patch",
        "value": "Max error 8.88 × 10⁻¹⁶ nats"
      },
      {
        "label": "Forced-token patch",
        "value": "Max error 6.3483 nats"
      },
      {
        "label": "Error limit",
        "value": "0.00002 nats"
      }
    ],
    "command": "cd starters/M3 && python3 worker.py < example.json",
    "artifact": "evidence/RSI-010.json"
  }
};
