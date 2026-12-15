/**
 * Skin Over Steel ESLint guardrails (Phase 4).
 *
 * (a) no-spacing-inline-style — ban style props that set fontSize / margin* / padding*
 * (b) no-raw-img — ban <img>; use next/image (or Figure)
 * (c) require-field-for-input — ban <input> unless nested under <Field>
 */

const SPACING_KEYS =
  /^(fontSize|margin|marginTop|marginBottom|marginLeft|marginRight|marginInline|marginInlineStart|marginInlineEnd|marginBlock|marginBlockStart|marginBlockEnd|padding|paddingTop|paddingBottom|paddingLeft|paddingRight|paddingInline|paddingInlineStart|paddingInlineEnd|paddingBlock|paddingBlockStart|paddingBlockEnd)$/;

function isFieldName(name) {
  return name === "Field";
}

function jsxName(node) {
  if (!node) return null;
  if (node.type === "JSXIdentifier") return node.name;
  if (node.type === "JSXMemberExpression") {
    return `${jsxName(node.object)}.${jsxName(node.property)}`;
  }
  return null;
}

function underField(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === "JSXElement" || p.type === "JSXFragment") {
      if (p.type === "JSXElement" && isFieldName(jsxName(p.openingElement.name))) {
        return true;
      }
    }
  }
  return false;
}

const noSpacingInlineStyle = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow inline style props that set font-size, margin, or padding (use tokens / components).",
    },
    schema: [],
    messages: {
      forbidden:
        "Do not set '{{prop}}' via inline style. Use a design token or component prop instead.",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.name !== "style" || !node.value) return;
        const expr =
          node.value.type === "JSXExpressionContainer"
            ? node.value.expression
            : null;
        if (!expr || expr.type !== "ObjectExpression") return;
        for (const prop of expr.properties) {
          if (prop.type !== "Property") continue;
          const key =
            prop.key.type === "Identifier"
              ? prop.key.name
              : prop.key.type === "Literal"
                ? String(prop.key.value)
                : null;
          if (key && SPACING_KEYS.test(key)) {
            context.report({ node: prop, messageId: "forbidden", data: { prop: key } });
          }
        }
      },
    };
  },
};

const noRawImg = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow raw <img>; use next/image or <Figure>.",
    },
    schema: [],
    messages: {
      forbidden: "Use next/image or <Figure> instead of raw <img>.",
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (jsxName(node.name) === "img") {
          context.report({ node, messageId: "forbidden" });
        }
      },
    };
  },
};

const requireFieldForInput = {
  meta: {
    type: "problem",
    docs: {
      description: "Require <input> to be nested under <Field>.",
    },
    schema: [],
    messages: {
      forbidden: "Wrap <input> in <Field> (label + control + optional hint).",
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (jsxName(node.name) !== "input") return;
        if (underField(node)) return;
        context.report({ node, messageId: "forbidden" });
      },
    };
  },
};

export default {
  meta: { name: "sos", version: "1.0.0" },
  rules: {
    "no-spacing-inline-style": noSpacingInlineStyle,
    "no-raw-img": noRawImg,
    "require-field-for-input": requireFieldForInput,
  },
};
