`src/App.tsx`

```ts
import {FactCheckLayer} from './FactCheckLayer';
import {useFactMarks} from './useFactMarks';
// Build transcript items as {id:String(i),text:t.text}; use marks to split text into <span className={`fc-mark fc-${mark.verdict}`} data-claim-id={mark.claimId}> inside each data-fc-text element.
// Add data-fc-text data-fc-id={String(i)} data-fc-speaker={speakers[t.speaker]?.display} data-fc-page={t.page_line} to each bubble text container.
// Mount <FactCheckLayer/> once beside the app root.
```

`src/style.css`

```css
@import './FactCheck.css';
```
