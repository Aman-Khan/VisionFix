# Demo Shop

Small React/TypeScript fixture for exercising VisionFix locally.

Select this folder in VisionFix:

```text
/Users/amankhan/Documents/ChatGPT/VisionFix/test-project/demo-shop
```

The Project Scanner should identify TypeScript, React, npm scripts, `src/main.tsx`, and the test file. This folder is intentionally not a separate Git repository so it remains versioned with the VisionFix project.

## Deliberate visual bug

The cart-total panel intentionally overlaps the product cards on desktop. Capture this broken layout for a VisionFix screenshot test. The source is `src/styles.css` in the `.checkout-summary` rule.
