# Click doctor

A button looks fine, but clicking it does nothing. This script tests what really receives the click, names the element that blocks it, and suggests the fix.

**Try it:** https://codepen.io/shoron-wordpress-shopify-developer/pen/azwoyLZ

## Use it on your page

1. Open the page in Chrome or Edge, right-click the button and choose **Inspect**. If something lies on top of it, find the button in the **Elements** panel and select it there.
2. Copy [`click-doctor.js`](click-doctor.js), paste it into the **Console** and press Enter.
3. Run:

```js
clickDoctor.check($0)
```

`$0` is the element you selected. You can also pass one yourself:

```js
clickDoctor.check(document.querySelector(".add-to-cart"))
```

It clicks nothing, sends nothing and changes nothing. If the button is outside the window, the page scrolls to it.

## The reasons it finds

| Reason | Where it often comes from |
|---|---|
| An invisible layer lies on top | A popup or menu overlay that was only faded out |
| A `::before` or `::after` lies on top | A theme's hover effect or card link |
| `pointer-events: none` on the element or a parent | A loading state that was never removed |
| `inert` on a parent | A popup that did not clean up after closing |
| `disabled` on the button or its fieldset | A choice that is not complete yet |
| A required field that nobody can see | A form field hidden with CSS. The browser stops the form without telling the visitor |
| The element is cut off by `overflow` | A box with a fixed height |

For a layer on top, it also says how much of the button is covered, because a chat bubble or cookie bar often covers only a part.

If it finds nothing, the click arrives. Then look for an error in the console or a missing event listener.

## Limits

- It checks the page as it is now. Open the menu or popup first if the problem only happens then.
- It tests nine points of the element, so a very small cover can slip through.
- It doesn't check your JavaScript.
- Checked in a Chromium browser only.

## Tests

[`test.html`](test.html) builds 16 small pages, clicks what is really at that spot, and compares the outcome with the answer. Serve the folder with any local web server and open it.

See also: [layer-doctor](https://github.com/sasscoding1/layer-doctor), for a `z-index` that does nothing.

Made by [Sheikh Abu Sufian Shoron](https://github.com/sasscoding1), WordPress and Shopify developer at [Thecodude](https://thecodude.com/). Built with help from an AI coding assistant.
