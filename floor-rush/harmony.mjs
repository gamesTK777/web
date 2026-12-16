// s = sharp, hi = upper inversion. Each row is D, F, J, K in MIDI pitch.
// Beat numbers refer to the measured grids in charts/, including each pickup.
// These are playable voicings, not a note-for-note transcription. Adjacent
// chords share upper notes where possible. Leave the third open on drum fills.
const voicings = {
  A:      [57, 61, 64, 73],
  Ahi:    [57, 64, 69, 73],
  B:      [59, 63, 66, 71],
  Bm:     [59, 62, 66, 71],
  B5:     [59, 66, 71, 78],
  Bm7:    [59, 66, 69, 74], // B minor seventh
  Csm:    [56, 61, 64, 73], // C# minor
  Cshi:   [61, 64, 68, 73],
  Cs5:    [56, 61, 68, 73],
  D:      [57, 62, 66, 74],
  E:      [59, 64, 68, 76],
  E5:     [59, 64, 71, 76],
  Fsm:    [57, 61, 66, 73], // F# minor
  Fshi:   [61, 66, 69, 73],
  Fsm7:   [57, 61, 66, 76], // F# minor seventh
  Fs5:    [61, 66, 73, 78],
  Gsm:    [56, 63, 68, 71], // G# minor
};

function arrange(count, changes) {
  const notes = Array(count);
  let end = count;
  for (let i = changes.length - 1; i >= 0; i--) {
    const [start, chord] = changes[i];
    notes.fill(voicings[chord], start, end);
    end = start;
  }
  return notes;
}

export const harmony = {
  cherry: arrange(270, [
    [0,'A'], [2,'Fsm'], [4,'D'], [6,'E'], [8,'A'], [10,'Fsm'], [12,'D'], [14,'E'],
    [16,'D'], [18,'Fsm'], [22,'E'], [24,'E5'], [26,'Fsm'], [30,'E'],
    [32,'A'], [34,'Fsm7'], [44,'D'], [46,'A'],
    [48,'Bm'], [56,'Csm'], [58,'D'], [62,'A'],
    [64,'Bm'], [66,'Fsm'], [70,'Bm'], [72,'Csm'], [74,'D'], [78,'A'],
    [80,'Bm'], [84,'Fs5'], [90,'Fsm'], [94,'E5'],
    [96,'Bm'], [98,'Fsm7'], [102,'A'], [104,'Bm'], [106,'Fsm'], [110,'Bm'],
    [112,'B5'], [116,'D'], [118,'Bm'], [122,'Fs5'], [126,'Ahi'],
    [128,'Bm'], [130,'Fsm'], [134,'Ahi'], [136,'Bm'], [138,'Fsm'], [142,'Ahi'],
    [144,'Bm7'], [154,'Fs5'], [158,'Fsm'], [160,'E'], [162,'Fs5'],
    [170,'Fshi'], [178,'Fsm'], [186,'Fshi'], [194,'Fs5'],
    [202,'Fshi'], [204,'Ahi'], [206,'Bm'], [210,'Fsm'], [212,'Ahi'], [214,'Bm7'],
    [218,'Fsm'], [220,'Ahi'], [222,'Bm'], [226,'Fsm'], [228,'Bm'],
    [232,'Fshi'], [236,'Ahi'], [238,'Bm'], [242,'Fsm'], [244,'Ahi'], [246,'Bm'],
    [250,'Fsm'], [252,'Ahi'], [254,'Bm7'], [262,'Bm']
  ]),
  orbit: arrange(291, [
    [0,'Csm'], [2,'Cs5'], [10,'Fsm7'], [18,'Cs5'], [26,'Fsm'],
    [34,'Csm'], [42,'Fsm7'], [50,'Csm'], [58,'Fsm7'],
    [66,'A'], [70,'B'], [74,'Csm'], [82,'A'], [86,'B'], [90,'Gsm'], [94,'Csm'],
    [98,'A'], [102,'B'], [106,'Gsm'], [110,'Cs5'],
    [114,'Ahi'], [118,'B'], [122,'Cshi'], [130,'Ahi'], [134,'B'], [138,'Cshi'],
    [142,'Cs5'], [146,'Ahi'], [150,'B'], [154,'Cshi'],
    [162,'Ahi'], [166,'B'], [170,'Cshi'],
    [178,'A'], [182,'B'], [186,'Cs5'], [194,'A'], [198,'B'], [202,'Gsm'],
    [206,'E5'], [210,'Csm'], [216,'Gsm'], [220,'A'], [222,'B'],
    [226,'Cshi'], [234,'Ahi'], [238,'B'], [242,'Cshi'],
    [250,'Ahi'], [254,'B'], [258,'Cshi'], [266,'Ahi'], [270,'B'], [274,'Cshi']
  ]),
  sunrise: arrange(299, [
    [0,'A'], [3,'D'], [8,'A'], [11,'Fsm'], [19,'D'], [23,'E'], [27,'Fsm'],
    [34,'D'], [38,'E'], [42,'Fsm'], [46,'A'], [50,'D'], [54,'E'], [58,'Fsm'],
    [66,'D'], [70,'E5'], [74,'Fsm'], [78,'A'], [82,'D'], [86,'E5'], [90,'Fsm7'],
    [94,'Ahi'], [98,'Fshi'], [102,'D'], [104,'Ahi'], [106,'E'], [110,'Ahi'],
    [114,'Fshi'], [118,'D'], [120,'Ahi'], [122,'E5'], [126,'Ahi'],
    [130,'Fshi'], [134,'D'], [136,'Ahi'], [138,'E'], [142,'Ahi'],
    [146,'Fsm'], [150,'D'], [152,'A'], [154,'E'],
    [162,'Fsm'], [166,'Cshi'], [168,'A'], [170,'E'], [174,'A'],
    [178,'Fsm'], [182,'Cshi'], [184,'A'], [186,'E'], [190,'A'],
    [194,'D'], [198,'Fsm7'], [202,'E'], [206,'Fsm'], [208,'Csm'],
    [210,'D'], [214,'Ahi'], [218,'E5'], [220,'E'], [224,'Ahi'],
    [226,'Fshi'], [230,'D'], [232,'Ahi'], [234,'E'], [238,'Ahi'],
    [242,'Fshi'], [246,'D'], [248,'Ahi'], [250,'E'], [254,'Ahi'],
    [258,'Fshi'], [262,'D'], [264,'Ahi'], [266,'E'], [270,'Ahi'],
    [274,'Fshi'], [278,'D'], [280,'Ahi'], [282,'E'], [290,'Fsm'], [294,'Csm']
  ])
};
