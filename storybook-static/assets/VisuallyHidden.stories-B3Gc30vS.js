import{j as e}from"./cn-B2basOrb.js";import"./iframe-BOPWtB8I.js";import{B as t}from"./Button-qO55PykB.js";import{S as o}from"./search-C8DXhTw9.js";import{c as p}from"./createLucideIcon-bxHlAGR8.js";import{B as c}from"./bell-Bhbv0CvN.js";import{U as x}from"./user-BqCbtOJv.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";const u=[["path",{d:"M4 5h16",key:"1tepv9"}],["path",{d:"M4 12h16",key:"1lakjw"}],["path",{d:"M4 19h16",key:"1djgab"}]],b=p("menu",u);function s({children:m,as:h="span"}){return e.jsx(h,{className:"sr-only",children:m})}s.__docgenInfo={description:`VisuallyHidden - Hide content visually but keep it accessible to screen readers

Use this for:
- Icon-only buttons that need accessible labels
- Additional context for screen reader users
- Form labels that are visually implied but not shown`,methods:[],displayName:"VisuallyHidden",props:{children:{required:!0,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:""},as:{required:!1,tsType:{name:"union",raw:"'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'",elements:[{name:"literal",value:"'span'"},{name:"literal",value:"'div'"},{name:"literal",value:"'p'"},{name:"literal",value:"'h1'"},{name:"literal",value:"'h2'"},{name:"literal",value:"'h3'"},{name:"literal",value:"'h4'"},{name:"literal",value:"'h5'"},{name:"literal",value:"'h6'"}]},description:"Element to render as",defaultValue:{value:"'span'",computed:!1}}}};const B={title:"Atoms/VisuallyHidden",component:s,parameters:{layout:"centered",docs:{description:{component:"VisuallyHidden hides content visually while keeping it accessible to screen readers. Use this for icon-only buttons, additional context for screen reader users, or form labels that are visually implied but not shown."}}},tags:["autodocs"],argTypes:{as:{control:"select",options:["span","div","p","h1","h2","h3","h4","h5","h6"],description:"Element to render as"}}},a={args:{children:"This text is visually hidden but accessible to screen readers"}},n={render:()=>e.jsxs("div",{className:"flex gap-2",children:[e.jsx(t,{variant:"ghost",size:"icon","aria-label":"Search",children:e.jsx(o,{className:"h-5 w-5"})}),e.jsx(t,{variant:"ghost",size:"icon","aria-label":"Menu",children:e.jsx(b,{className:"h-5 w-5"})}),e.jsx(t,{variant:"ghost",size:"icon","aria-label":"Notifications",children:e.jsx(c,{className:"h-5 w-5"})}),e.jsxs(t,{variant:"ghost",size:"icon",children:[e.jsx(x,{className:"h-5 w-5"}),e.jsx(s,{children:"User profile"})]})]})},i={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{children:[e.jsx("h3",{className:"text-white font-medium mb-2",children:"With Context"}),e.jsxs("button",{className:"flex items-center gap-2 px-4 py-2 bg-accent-primary rounded-lg text-white",children:[e.jsx(c,{className:"h-4 w-4"}),e.jsx("span",{children:"3"}),e.jsx(s,{children:"unread notifications"})]})]}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-white font-medium mb-2",children:"Without Context (less accessible)"}),e.jsxs("button",{className:"flex items-center gap-2 px-4 py-2 bg-nova-input rounded-lg text-white",children:[e.jsx(c,{className:"h-4 w-4"}),e.jsx("span",{children:"3"})]})]})]})},r={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{children:[e.jsx("h4",{className:"text-text-muted text-sm mb-1",children:"As span (default)"}),e.jsx(s,{as:"span",children:"Hidden span content"}),e.jsx("span",{className:"text-white",children:"Visible text"})]}),e.jsxs("div",{children:[e.jsx("h4",{className:"text-text-muted text-sm mb-1",children:"As heading"}),e.jsx(s,{as:"h2",children:"Section heading for screen readers"}),e.jsx("p",{className:"text-white",children:"Content under the hidden heading"})]}),e.jsxs("div",{children:[e.jsx("h4",{className:"text-text-muted text-sm mb-1",children:"As paragraph"}),e.jsx(s,{as:"p",children:"Additional context that sighted users don't need but screen reader users benefit from."}),e.jsx("p",{className:"text-white",children:"Main visible content"})]})]})},l={render:()=>e.jsxs("table",{className:"w-full text-left",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"border-b border-border-subtle",children:[e.jsxs("th",{className:"py-2 px-4 text-text-muted font-medium",children:["Agent",e.jsx(s,{as:"span",children:" name"})]}),e.jsxs("th",{className:"py-2 px-4 text-text-muted font-medium",children:["Status",e.jsx(s,{as:"span",children:" indicator"})]}),e.jsxs("th",{className:"py-2 px-4 text-text-muted font-medium text-right",children:["Tasks",e.jsx(s,{as:"span",children:" count"})]})]})}),e.jsxs("tbody",{children:[e.jsxs("tr",{className:"border-b border-border-subtle",children:[e.jsx("td",{className:"py-2 px-4 text-white",children:"Friday"}),e.jsx("td",{className:"py-2 px-4",children:e.jsxs("span",{className:"flex items-center gap-2 text-accent-success",children:[e.jsx("span",{className:"w-2 h-2 rounded-full bg-accent-success"}),"Online"]})}),e.jsx("td",{className:"py-2 px-4 text-white text-right",children:"12"})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"py-2 px-4 text-white",children:"Nova"}),e.jsx("td",{className:"py-2 px-4",children:e.jsxs("span",{className:"flex items-center gap-2 text-accent-warning",children:[e.jsx("span",{className:"w-2 h-2 rounded-full bg-accent-warning"}),"Idle"]})}),e.jsx("td",{className:"py-2 px-4 text-white text-right",children:"5"})]})]})]})},d={render:()=>e.jsxs("form",{className:"space-y-4 w-80",children:[e.jsx("div",{children:e.jsxs("label",{className:"flex items-center gap-2",children:[e.jsx("input",{type:"checkbox",className:"rounded border-border-subtle bg-nova-input"}),e.jsx("span",{className:"text-white",children:"I agree to the terms"}),e.jsx(s,{as:"span",children:"and conditions"})]})}),e.jsxs("div",{className:"relative",children:[e.jsx(s,{as:"label",htmlFor:"search-input",children:"Search agents"}),e.jsx("input",{id:"search-input",type:"text",placeholder:"Search...",className:"w-full bg-nova-input border-none rounded-lg pl-10 pr-4 py-2 text-white"}),e.jsx(o,{className:"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted"})]})]})};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'This text is visually hidden but accessible to screen readers'
  }
}`,...a.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex gap-2">
      <Button variant="ghost" size="icon" aria-label="Search">
        <Search className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" aria-label="Menu">
        <Menu className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" aria-label="Notifications">
        <Bell className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon">
        <User className="h-5 w-5" />
        <VisuallyHidden>User profile</VisuallyHidden>
      </Button>
    </div>
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <div>
        <h3 className="text-white font-medium mb-2">With Context</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent-primary rounded-lg text-white">
          <Bell className="h-4 w-4" />
          <span>3</span>
          <VisuallyHidden>unread notifications</VisuallyHidden>
        </button>
      </div>
      
      <div>
        <h3 className="text-white font-medium mb-2">Without Context (less accessible)</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-nova-input rounded-lg text-white">
          <Bell className="h-4 w-4" />
          <span>3</span>
        </button>
      </div>
    </div>
}`,...i.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <div>
        <h4 className="text-text-muted text-sm mb-1">As span (default)</h4>
        <VisuallyHidden as="span">Hidden span content</VisuallyHidden>
        <span className="text-white">Visible text</span>
      </div>
      
      <div>
        <h4 className="text-text-muted text-sm mb-1">As heading</h4>
        <VisuallyHidden as="h2">Section heading for screen readers</VisuallyHidden>
        <p className="text-white">Content under the hidden heading</p>
      </div>
      
      <div>
        <h4 className="text-text-muted text-sm mb-1">As paragraph</h4>
        <VisuallyHidden as="p">Additional context that sighted users don't need but screen reader users benefit from.</VisuallyHidden>
        <p className="text-white">Main visible content</p>
      </div>
    </div>
}`,...r.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <table className="w-full text-left">
      <thead>
        <tr className="border-b border-border-subtle">
          <th className="py-2 px-4 text-text-muted font-medium">
            Agent
            <VisuallyHidden as="span"> name</VisuallyHidden>
          </th>
          <th className="py-2 px-4 text-text-muted font-medium">
            Status
            <VisuallyHidden as="span"> indicator</VisuallyHidden>
          </th>
          <th className="py-2 px-4 text-text-muted font-medium text-right">
            Tasks
            <VisuallyHidden as="span"> count</VisuallyHidden>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr className="border-b border-border-subtle">
          <td className="py-2 px-4 text-white">Friday</td>
          <td className="py-2 px-4">
            <span className="flex items-center gap-2 text-accent-success">
              <span className="w-2 h-2 rounded-full bg-accent-success" />
              Online
            </span>
          </td>
          <td className="py-2 px-4 text-white text-right">12</td>
        </tr>
        <tr>
          <td className="py-2 px-4 text-white">Nova</td>
          <td className="py-2 px-4">
            <span className="flex items-center gap-2 text-accent-warning">
              <span className="w-2 h-2 rounded-full bg-accent-warning" />
              Idle
            </span>
          </td>
          <td className="py-2 px-4 text-white text-right">5</td>
        </tr>
      </tbody>
    </table>
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <form className="space-y-4 w-80">
      <div>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="rounded border-border-subtle bg-nova-input" />
          <span className="text-white">I agree to the terms</span>
          <VisuallyHidden as="span">and conditions</VisuallyHidden>
        </label>
      </div>
      
      <div className="relative">
        <VisuallyHidden as="label" htmlFor="search-input">
          Search agents
        </VisuallyHidden>
        <input id="search-input" type="text" placeholder="Search..." className="w-full bg-nova-input border-none rounded-lg pl-10 pr-4 py-2 text-white" />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
      </div>
    </form>
}`,...d.parameters?.docs?.source}}};const A=["Default","IconButtonWithLabel","WithVisuallyHiddenContext","DifferentElements","TableWithHeaders","FormExample"];export{a as Default,r as DifferentElements,d as FormExample,n as IconButtonWithLabel,l as TableWithHeaders,i as WithVisuallyHiddenContext,A as __namedExportsOrder,B as default};
