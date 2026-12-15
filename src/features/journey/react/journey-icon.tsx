// Icon paths from MIT upstream 522a5a8; see LICENSE.upstream.
import {createElement} from 'react';
export type IconName='minus'|'plus'|'expand'|'arrowLeft'|'arrowRight'|'close'|'chevron'|'sun'|'moon';
  const line = {fill:'none', stroke:'currentColor', 'stroke-linecap':'round', 'stroke-linejoin':'round'};
  const ICONS:Record<IconName,[number,[string,Record<string,string|number>][]]> = {
    minus: [14, [['path', {...line, d:'M3.79167 7H10.2083'}]]],
    plus: [14, [['path', {...line, d:'M3.79167 7H10.2083M7 3.79167V10.2083'}]]],
    expand: [14, [['path', {...line, d:'M8.60417 8.60417L11.8125 11.8125M8.60417 5.39583L11.8125 2.1875M11.8125 9.13894V11.8125H9.1389M11.8125 4.86111V2.1875H9.1389M2.1875 9.13894V11.8125H4.86111M2.1875 11.8125L5.39583 8.60417M2.1875 4.86111V2.1875H4.86111M5.39583 5.39583L2.1875 2.1875'}]]],
    arrowLeft: [14, [['path', {...line, d:'M7 11.5208L2.47917 7L7 2.47917M11.5208 7H2.47917'}]]],
    arrowRight: [14, [['path', {...line, d:'M2.47917 7H11.5208M7 2.47917L11.5208 7L7 11.5208'}]]],
    close: [12, [['path', {...line, 'stroke-width':1.2, d:'M3 3L9 9M9 3L3 9'}]]],
    chevron: [12, [['path', {...line, 'stroke-width':.75, d:'M3.375 4.6875L6 7.3125L8.625 4.6875'}]]],
    sun: [14, [['path', {fill:'currentColor', d:'M7 9.625C8.44975 9.625 9.625 8.44975 9.625 7C9.625 5.55025 8.44975 4.375 7 4.375C5.55025 4.375 4.375 5.55025 4.375 7C4.375 8.44975 5.55025 9.625 7 9.625Z'}],
      ['path', {...line, 'stroke-width':1.2, d:'M7 1.12306V2.29845M7 11.7015V12.8769M2.84591 2.84496L3.67456 3.67361M10.3266 10.3263L11.1552 11.1549M1.12308 7H2.29846M11.7018 7H12.8772M3.67456 10.3263L2.84591 11.1549M11.1552 2.84496L10.3266 3.67361'}]]],
    moon: [14, [['path', {fill:'currentColor', opacity:.3, d:'M12.1037 7.27177C12.0505 8.25706 11.7131 9.20586 11.1322 10.0035C10.5513 10.8011 9.75175 11.4133 8.83029 11.7662C7.90883 12.1192 6.90488 12.1976 5.93979 11.9921C4.97469 11.7866 4.08978 11.306 3.39202 10.6083C2.69426 9.91061 2.21353 9.02575 2.00794 8.06068C1.80234 7.09561 1.88069 6.09164 2.2335 5.17015C2.58632 4.24865 3.1985 3.44908 3.99604 2.86808C4.79358 2.28709 5.74234 1.94954 6.72763 1.89625C6.95747 1.88376 7.07779 2.1573 6.95577 2.35196C5.99802 3.88433 5.59498 5.59893 6.998 7.00196C8.40103 8.40499 10.1156 8.00194 11.648 7.04419C11.8432 6.92218 12.1162 7.04192 12.1037 7.27177Z'}]]],
  };

const names:Record<string,string>={'stroke-linecap':'strokeLinecap','stroke-linejoin':'strokeLinejoin','stroke-width':'strokeWidth'};
export function JourneyIcon({name}:{name:IconName}){const [size,shapes]=ICONS[name];return <svg className={`icon icon-${name}`} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">{shapes.map(([tag,attrs],i)=>createElement(tag,{key:i,...Object.fromEntries(Object.entries(attrs).map(([k,v])=>[names[k]||k,v]))}))}</svg>}
