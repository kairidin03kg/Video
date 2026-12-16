# vo_lines.py - the narration script (Hindi, corrected from the faster-whisper transcript) + timing helpers.
# Each line: (whisper segment indices it spans, shots covered, Hindi text for TTS, English gloss)
import json
import numpy as np

LINES = [
    ([0, 1, 2], "01-03", "चार सौ पाउंड स्टील, पृथ्वी की सर्वश्रेष्ठ खेल अकादमी का सबसे ताकतवर इंसान, और आपकी गर्दन।",
     "Four hundred pounds of steel, the strongest man of the best sports academy on Earth, and your neck."),
    ([3], "07", "आपकी कलाई पर बंधी पट्टी का वज़न एक हज़ार पाउंड है।",
     "The band strapped to your wrist weighs one thousand pounds."),
    ([4, 5], "09", "इंसान द्वारा ज़मीन से उठाया गया सबसे भारी बारबेल भी इससे थोड़ा ही ज़्यादा था।",
     "The heaviest barbell ever lifted off the ground by a human was only a little more than this."),
    ([6], "12-16", "आपने दस सालों से ऐसी चार पट्टियाँ पहनी हैं।",
     "For ten years you have worn four such bands."),
    ([7], "19", "ये मेरे गुरु के लिए हैं।",
     "These are for my Guru."),
    ([8], "21-23", "तीन हफ़्ते पहले यही स्टेडियम आप पर हँस रहा था।",
     "Three weeks ago this same stadium was laughing at you."),
    ([9], "23-24", "सौ मीटर की दौड़।",
     "The hundred-metre race."),
    ([10], "24", "बाकियों में सबसे धीमा धावक इसे ग्यारह सेकंड में पूरा करता है।",
     "The slowest of the others finishes it in eleven seconds."),
    ([11], "24-25", "आपको इकतालीस सेकंड लगते हैं।",
     "You take forty-one seconds."),
    ([12, 13], "26", "आप चार हज़ार पाउंड का वज़न ढो रहे हैं, जो एक कार के वज़न के बराबर है।",
     "You are carrying four thousand pounds, the weight of a car."),
    ([14], "26", "यहाँ किसी को ये बात नहीं पता है।",
     "Nobody here knows this."),
    ([15], "28-29", "आपके हाथ मुड़ने से पहले रॉड मुड़ जाती है।",
     "The bar bends before your arms do."),
    ([16, 17, 18], "30-32", "चार सौ बारह छात्र हैं, और लगातार तीसरे साल आप चार सौ बारहवें स्थान पर हैं।",
     "There are 412 students, and for the third year running you are in 412th place."),
    ([19], "34-35", "यहाँ चार लोग सब कुछ जीतते हैं।",
     "Here, four people win everything."),
    ([20], "35", "और वे चारों आपकी ओर आ रहे हैं।",
     "And all four of them are coming towards you."),
    ([21, 22], "37-40", "स्प्रिंटर बंदूक की आवाज़ के ग्यारह बटा सौ सेकंड बाद अपने ब्लॉक से निकलता है।",
     "The sprinter leaves his blocks eleven hundredths of a second after the gun."),
    ([23], "41", "दस से कम होने पर नियम पुस्तिका इसे गलत शुरुआत मानती है।",
     "Under ten, the rulebook calls it a false start."),
    ([24], "42", "ये कहते हैं, कोई इंसान इतनी तेज़ी से प्रतिक्रिया नहीं दे सकता।",
     "They say no human can react that fast."),
    ([25], "43-45", "भाला फेंकने वाला अपना भाला अंतिम रेखा के भी पार फेंक देता है।",
     "The javelin thrower throws his javelin past the final line."),
    ([26], "48-50", "किसी ने लंबे वाले को कभी हारते नहीं देखा।",
     "No one has ever seen the tall one lose."),
    ([27], "50-52", "और गोल्ड बोर्ड की हर लाइन पर उस विशालकाय का नाम है।",
     "And every line of the gold board carries the giant's name."),
]


def vad_segments(path, thr_db=-28.0):
    import soundfile as sf
    from scipy.ndimage import binary_closing, binary_opening
    y, sr = sf.read(path)
    if y.ndim > 1:
        y = y.mean(1)
    hop = sr // 100
    n = len(y) // hop
    rms = np.sqrt(np.mean(y[: n * hop].reshape(n, hop) ** 2, 1) + 1e-12)
    db = 20 * np.log10(rms)
    db -= db.max()
    act = binary_opening(binary_closing(db > thr_db, np.ones(8)), np.ones(6))
    segs, i = [], 0
    while i < n:
        if act[i]:
            j = i
            while j < n and act[j]:
                j += 1
            segs.append((i / 100, j / 100))
            i = j
        else:
            i += 1
    return segs


# Final speech end per line, read from the -28 dB VAD of the demucs vocal stem (checked by hand against
# the whisper word times; whisper stretches segment-final words into the pauses).
END_FIX = [4.93, 11.81, 16.18, 21.55, 25.02, 28.15, 30.35, 33.30, 34.98, 38.15, 40.10, 43.26, 48.12, 50.87,
           52.60, 56.04, 58.97, 61.07, 64.36, 67.27, 70.00]


def line_times(words_json, vocals_wav):
    """start/end per line: whisper word times refined with a VAD of the demucs vocal stem
    (whisper stretches the last word of a segment into the following pause)."""
    segs = json.load(open(words_json, encoding="utf-8"))
    vad = vad_segments(vocals_wav)
    starts = [segs[ix[0]]["words"][0]["s"] for ix, *_ in LINES]
    out = []
    for k, (ix, shots, text, gloss) in enumerate(LINES):
        words = sum((segs[i]["words"] for i in ix), [])
        s, e = words[0]["s"], words[-1]["e"]
        nxt = starts[k + 1] if k + 1 < len(LINES) else 70.2
        # snap start to a VAD onset close to whisper's start
        cand = [a for a, b in vad if s - 0.3 <= a <= s + 0.5]
        if cand:
            s = min(cand, key=lambda a: abs(a - s))
        # end: last VAD activity inside the line window
        last_w = words[-1]
        ends = [min(b, nxt - 0.05) for a, b in vad if a < min(e, nxt) and b > s]
        if ends:
            e_v = max(ends)
            e = min(e, e_v + 0.05) if (last_w["e"] - last_w["s"]) > 0.45 else min(max(e, s + 0.3), nxt - 0.05)
            e = min(e, e_v + 0.08)
        e = END_FIX[k]
        out.append({"n": k + 1, "start": round(s, 2), "end": round(e, 2), "shots": shots, "text": text, "gloss": gloss,
                    "asr": " ".join(segs[i]["text"] for i in ix)})
    return out
