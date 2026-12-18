/* Facts of "AdminForge: Declarative Privileged-Identity Management for Linux Server Fleets"
   (SBSeg 2026, Tools Track, DOI 10.5753/sbseg_estendido.2026.33565). Values copied from the paper's LaTeX (main.tex);
   "src" says the section or table. Nothing here is computed for the page. */
window.FATOS = {
  paper: {
    slug: 'adminforge',
    title: 'AdminForge: Declarative Privileged-Identity Management for Linux Server Fleets',
    venue: 'SBSeg 2026 (Tools Track)',
    doi: '10.5753/sbseg_estendido.2026.33565',
    url: 'https://doi.org/10.5753/sbseg_estendido.2026.33565',
    code: 'https://github.com/BagualOps/adminforge-sbseg2026',
    page: 'https://bagualops.github.io/adminforge-page/',
    bibtex: String.raw`@inproceedings{ribeiro2026adminforge,
  author    = {Rui de Quadros Ribeiro and Cristhian Kapelinski and Diego Kreutz},
  title     = {AdminForge: Declarative Privileged-Identity Management for Linux Server Fleets},
  booktitle = {Anais Estendidos do XXVI Simp{\'o}sio Brasileiro de Ciberseguran{\c{c}}a},
  location  = {Arma{\c{c}}{\~a}o dos B{\'u}zios/RJ},
  year      = {2026},
  pages     = {81--90},
  publisher = {SBC},
  address   = {Porto Alegre, RS, Brasil},
  doi       = {10.5753/sbseg_estendido.2026.33565},
  url       = {https://sol.sbc.org.br/index.php/sbseg_estendido/article/view/44454}
}`
  },
  authors: [
    { name: 'Rui de Quadros Ribeiro', orcid: '0000-0003-0287-9007' },
    { name: 'Cristhian Kapelinski', orcid: '0009-0005-5750-022X', site: 'https://kapelinski.dev' },
    { name: 'Diego Kreutz', orcid: '0000-0003-0830-0238', site: 'https://diegokreutz.github.io/' }
  ],
  study: {                          // src: Usability Evaluation, Table "Aggregated construct results", Appendix Table "Median rating per task"
    participants: 5, tasks: 9,
    // median confidence (mean), median ease (mean), in the order performed
    rows: [
      { id: 'user',    conf: [7, 6.6], ease: [6, 6.0] },
      { id: 'servers', conf: [7, 6.6], ease: [6, 6.2] },
      { id: 'groups',  conf: [7, 6.4], ease: [7, 6.6] },
      { id: 'grant',   conf: [7, 6.6], ease: [6, 6.4] },
      { id: 'apply',   conf: [6, 5.8], ease: [6, 6.0] },
      { id: 'sudo',    conf: [7, 6.2], ease: [5, 4.6] },
      { id: 'revoke',  conf: [7, 6.4], ease: [6, 5.8] },
      { id: 'audit',   conf: [5, 5.0], ease: [6, 5.0] },
      { id: 'history', conf: [7, 6.6], ease: [6, 6.4] }
    ],
    // pooled over participants' item-level responses (20 responses each; intention to use, 15)
    constructs: [
      { id: 'use',  median: 6, iqr: [3.8, 7.0], top: 60, mean: 5.40, sd: 1.76 },
      { id: 'ease', median: 6, iqr: [4.5, 7.0], top: 70, mean: 5.55, sd: 1.61 },
      { id: 'int',  median: 6, iqr: [4.5, 7.0], top: 73, mean: 5.47, sd: 1.77 },
      { id: 'sec',  median: 6, iqr: [3.0, 7.0], top: 65, mean: 5.30, sd: 1.81 }
    ]
  },
  perf: {                           // src: Performance Evaluation, Table "Cost per operation by fleet size" (medians of 5 runs)
    jobs: 25, peakMiB: 20,
    n: [5, 10, 25, 50],
    cold:   { seq: [70.5, 141.0, 350.7, 703.6], par: [15.2, 15.9, 19.6, 38.7], perHost: 14,   speedup: 18.2 },
    verify: { seq: [23.7, 47.6, 118.3, 234.9],  par: [5.1, 5.4, 6.7, 13.2],    perHost: 4.7,  speedup: 17.8 },
    audit:  { seq: [1.2, 2.4, 5.9, 11.6],       par: [0.34, 0.40, 0.49, 0.87], perHost: 0.23, speedup: 13.3 },
    noChange: [0.09, 0.11, 0.16, 0.27]
  },
  ansible: {                        // src: Performance Evaluation, "Comparison with Ansible"
    firstRun: { ansible: 59.4, adminforge: 38.7 },   // N = 50, 25 parallel connections matched to --jobs 25
    rerun: { n10: 17.4, n50: 57.4 },                 // Ansible must connect to every host
    files: 3, yamlLines: 78, commands: 29            // same state at N = 10
  },
  related: [
    { title: 'RAGtrap: Source Revocation and Indexed Provenance Lookup for Poisoned RAG Corpora', venue: 'SBSeg 2026 (WTICG)',
      paper: 'https://ragtrap.github.io/assets/paper/ragtrap.pdf', page: 'https://ragtrap.github.io/', code: 'https://github.com/CristhianKapelinski/sbseg2026-ragtrap' },
    { title: 'A Multi-Scanner Census of the Linux Operating-System Base Images of Docker Hub', venue: 'SBSeg 2026',
      paper: 'https://chimangoscan.github.io/os-census-page/assets/paper/os-census.pdf', page: 'https://chimangoscan.github.io/os-census-page/', code: 'https://github.com/ChimangoScan/os-census' },
    { title: 'A Uniform Random-Sample Security Measurement of Docker Hub Images', venue: 'SBSeg 2026',
      paper: 'https://chimangoscan.github.io/chimango-baseline-page/assets/paper/chimango-baseline.pdf', page: 'https://chimangoscan.github.io/chimango-baseline-page/', code: 'https://github.com/ChimangoScan/chimango-baseline' },
    { title: 'CryptoCensus: Cryptographic Posture and Post-Quantum Readiness of Docker Hub', venue: 'SBSeg 2026 (WTICG)',
      paper: 'https://cristhiankapelinski.github.io/cryptocensus-page/assets/paper/cryptocensus.pdf', page: 'https://cristhiankapelinski.github.io/cryptocensus-page/', code: 'https://github.com/CristhianKapelinski/cryptocensus' }
  ]
};
