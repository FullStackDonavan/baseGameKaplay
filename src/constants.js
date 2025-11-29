export const scaleFactor = 4;

export const dialogueData = {
  pc: 'Loading Genesis 1:1...', // Initial fallback
  "cs-degree": `This is my CS degree...`,
  "sofa-table": `That's my sofa...`,
  tv: `That's my TV...`,
  bed: `This is where I sleep...`,
  resume: `This is my desk and on it is my resume...`,
  projects: `Info about this portfolio...`,
  library: `There are a lot of programming books...`,
  exit: `If you want to exit JSLegendDev's portfolio, just close the tab.`,
};

// Fetch Genesis 1:1 and update the pc dialogue
fetch('/api/verse?book=Genesis&chapter=1&verse=1')
  .then(res => res.json())
  .then(data => {
    if (data.verse?.text) {
      dialogueData.pc = `Genesis 1:1 — "${data.verse.text}"`
    } else {
      dialogueData.pc = 'Failed to load Genesis 1:1.'
    }
  })
  .catch(() => {
    dialogueData.pc = 'Error loading Genesis 1:1.'
  })

