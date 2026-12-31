# Design reference

Source: https://cred.club/
Page: CRED. not everyone gets it.

Measured from 105 rendered elements at 1536 x 816px. This is a sample of the current document and state, not the original design source.

## Color palette

Only observed CSS colors are listed. Usage labels describe where a color was found. Hex is an sRGB preview; retain the original CSS value for its color space and transparency.

Usage | Original CSS value | sRGB hex | Observed root properties | Occurrences
--- | --- | --- | --- | ---
Text | rgb(255, 255, 255) | #FFFFFF |  | 45
Text | rgba(255, 255, 255, 0.3) | #FFFFFF4D |  | 22
Text | rgb(0, 0, 0) | #000000 | --theme-color, --text-color | 1
Surface | rgb(0, 0, 0) | #000000 | --theme-color, --text-color | 6
Surface | rgb(255, 255, 255) | #FFFFFF |  | 3
Border | rgb(246, 246, 246) | #F6F6F6 |  | 1
Gradient | rgb(255, 255, 255) | #FFFFFF |  | 1
Icon | rgb(255, 255, 255) | #FFFFFF |  | 15

## Typography

Role | Family | Size | Weight | Line height | Tracking | Text transform
--- | --- | --- | --- | --- | --- | ---
Section heading | Overpass-SemiBold | 36px | 600 | 41.6px | 3.5px | uppercase
Body | gilroy-regular | 16px | 400 | normal | normal | none

## Spacing

Value | Occurrences
--- | ---
14px | 6
15px | 3
20px | 2
30px | 2
100px | 2
125px | 16
180px | 2

## Layout gaps

No values observed in this sample.

## Corner radii

No values observed in this sample.

## Shadows

No values observed in this sample.

## Motion durations

Value | Occurrences
--- | ---
0.6s | 3

## Motion easing

Value | Occurrences
--- | ---
ease-in-out | 3

## Component recipes

Computed styles for the captured state. Selectors identify sampled elements; text and placeholders come from the page. Form values are excluded. These style specimens do not reconstruct child markup or uncaptured interaction states.

## Layout measurements

Element | Width | Display | Columns | Gap | Padding (T R B L)
--- | --- | --- | --- | --- | ---
section | 1537px | flex | none | normal | 125px 125px 125px 125px
section | 1536px | flex | none | normal | 125px 125px 125px 125px
section | 1536px | flex | none | normal | 125px 125px 125px 125px
section | 1536px | flex | none | normal | 125px 125px 125px 125px
footer | 1537px | block | none | normal | 180px 100px 180px 100px

## Responsive conditions

- `(max-width: 1280px)`
- `(max-width: 1040px)`
- `(max-width: 890px)`
- `(max-width: 767px)`
- `screen and (min-width: 768px) and (max-width: 1024px)`
- `screen and (max-width: 900px)`
- `only screen and (min-width: 901px) and (max-width: 1279px)`
- `screen and (max-width: 380px)`
- `screen and (max-width: 1279px)`
- `(max-width: 1024px)`
- `(min-width: 1025px)`
- `screen and (max-width: 767px)`
- `screen and (max-device-width: 480px)`
- `screen and (max-width: 480px)`
- `(max-width: 380px)`
- `screen and (max-width: 1024px)`
- `(min-width: 1500px)`

## CSS custom properties

Names and values read from the root element; no new token names or ramps were generated.

Property | Value
--- | ---
--theme-color-light | rgba(0,0,0,.04)
--theme-color | #000
--100vh | 816px
--text-color | #000

## Capture coverage

- 1 stylesheet(s) could not be inspected. Computed styles are still measured.
- Sampling excludes hidden elements and Sitepeel tools. Offscreen rendered elements may be included. Counts refer to the sample, not the entire website.
- Colors are CSS values, not a screenshot pixel palette. Images, compositing and gradients can affect their visible appearance.
- Hover, focus, active states, other viewport sizes, iframe documents and shadow trees need separate captures.
- No inferred brand personality, invented colors, placeholder copy or unobserved code is presented as a page measurement.
