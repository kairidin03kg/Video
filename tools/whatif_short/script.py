"""Сценарий 30-секундного ролика «What If You Had 999 Luck?» (оригинальный сюжет и персонажи)."""

TITLE = "What If You Had 999 Luck?"
VOICE = "kal16"      # голос flite: slt, rms, kal16, awb
TEMPO = 1.08         # ускорение речи
CAPTIONS = True      # субтитры поверх видео

# (сцена, закадровый текст). Длина сцены = длина фразы + пауза.
SHOTS = [
    ("bedroom",   "You overslept. Your exam starts in one minute."),
    ("bus_leave", "And the bus is already gone."),
    ("glow",      "But today, you have nine hundred ninety nine luck."),
    ("plates",    "Everyone else has about ten."),
    ("bus_back",  "So the driver forgets his lunch and comes right back."),
    ("class",     "You never studied. You just guess."),
    ("paper",     "One hundred percent."),
    ("bill",      "On the way out, you find a hundred dollars."),
    ("ticket",    "Then you win the lottery."),
    ("dark",      "But nobody told you. Luck runs out."),
    ("closeup",   "And yours just hit zero."),
    ("endcard",   "Subscribe to find out what happens next."),
]
