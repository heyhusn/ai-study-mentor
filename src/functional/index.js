/* Functional layer: core first, then every module registers its
   page handlers on window.App. App.jsx calls App.__runPage(name)
   after each screen mounts. */
import './core.js';
import './m01-03.js';
import './m04-06.js';
import './m07-09.js';
import './m10-11.js';
import './m12-13.js';
import './m14-16.js';
import './support-settings-sections.js';
