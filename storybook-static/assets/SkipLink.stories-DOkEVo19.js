import{j as e,c as h}from"./cn-B2basOrb.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";function t({targetId:a="main-content",children:o="Skip to main content",className:c}){const l=d=>{d.preventDefault();const r=document.getElementById(a);r&&(r.focus(),r.scrollIntoView())};return e.jsx("a",{href:`#${a}`,onClick:l,className:h("sr-only focus:not-sr-only","focus:fixed focus:top-4 focus:left-4 focus:z-[9999]","focus:px-4 focus:py-2 focus:bg-accent-primary focus:text-white","focus:rounded-lg focus:shadow-lg focus:outline-none","focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-nova-bg","transition-all",c),children:o})}t.__docgenInfo={description:`Skip Link - Accessibility component for keyboard users

Allows keyboard users to skip repetitive navigation and jump directly
to the main content. Only visible when focused.`,methods:[],displayName:"SkipLink",props:{targetId:{required:!1,tsType:{name:"string"},description:"Target element ID to skip to",defaultValue:{value:"'main-content'",computed:!1}},children:{required:!1,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:"Link text",defaultValue:{value:"'Skip to main content'",computed:!1}},className:{required:!1,tsType:{name:"string"},description:"Additional className"}}};const u={title:"Atoms/SkipLink",component:t,parameters:{layout:"fullscreen",docs:{description:{component:"Skip Link is an accessibility component that allows keyboard users to skip repetitive navigation and jump directly to the main content. It is visually hidden until focused."}}},tags:["autodocs"],argTypes:{targetId:{control:"text",description:"The ID of the target element to skip to"},children:{control:"text",description:"Link text content"}}},s={args:{targetId:"main-content",children:"Skip to main content"},render:a=>e.jsxs("div",{className:"min-h-screen bg-nova-bg",children:[e.jsx(t,{...a}),e.jsx("nav",{className:"p-4 border-b border-border-subtle bg-nova-secondary",children:e.jsxs("ul",{className:"flex gap-4 text-text-muted",children:[e.jsx("li",{children:e.jsx("a",{href:"#",className:"hover:text-white",children:"Home"})}),e.jsx("li",{children:e.jsx("a",{href:"#",className:"hover:text-white",children:"About"})}),e.jsx("li",{children:e.jsx("a",{href:"#",className:"hover:text-white",children:"Contact"})})]})}),e.jsxs("main",{id:"main-content",className:"p-8",tabIndex:-1,children:[e.jsx("h1",{className:"text-2xl font-bold text-white mb-4",children:"Main Content"}),e.jsx("p",{className:"text-text-muted",children:"Press Tab to focus the skip link. It will appear at the top-left of the page. Press Enter to skip navigation and jump here."})]})]})},n={args:{targetId:"article-content",children:"Jump to article"},render:a=>e.jsxs("div",{className:"min-h-screen bg-nova-bg",children:[e.jsx(t,{...a}),e.jsx("header",{className:"p-4 border-b border-border-subtle bg-nova-secondary",children:e.jsxs("nav",{className:"flex gap-4 text-text-muted",children:[e.jsx("a",{href:"#",className:"hover:text-white",children:"Articles"}),e.jsx("a",{href:"#",className:"hover:text-white",children:"Categories"}),e.jsx("a",{href:"#",className:"hover:text-white",children:"Tags"})]})}),e.jsxs("article",{id:"article-content",className:"p-8 max-w-2xl",tabIndex:-1,children:[e.jsx("h1",{className:"text-2xl font-bold text-white mb-4",children:"Article Title"}),e.jsx("p",{className:"text-text-muted",children:"This demonstrates a skip link with custom text targeting a specific article."})]})]})},i={render:()=>e.jsxs("div",{className:"min-h-screen bg-nova-bg",children:[e.jsx(t,{targetId:"navigation",className:"focus:top-4 focus:left-4",children:"Skip to navigation"}),e.jsx(t,{targetId:"search",className:"focus:top-4 focus:left-48",children:"Skip to search"}),e.jsx(t,{targetId:"content",className:"focus:top-4 focus:left-80",children:"Skip to content"}),e.jsx("div",{className:"p-4 border-b border-border-subtle bg-nova-secondary",children:e.jsx("nav",{id:"navigation",tabIndex:-1,children:e.jsxs("ul",{className:"flex gap-4 text-text-muted",children:[e.jsx("li",{children:e.jsx("a",{href:"#",className:"hover:text-white",children:"Link 1"})}),e.jsx("li",{children:e.jsx("a",{href:"#",className:"hover:text-white",children:"Link 2"})}),e.jsx("li",{children:e.jsx("a",{href:"#",className:"hover:text-white",children:"Link 3"})})]})})}),e.jsx("div",{className:"p-4",children:e.jsx("input",{id:"search",type:"search",placeholder:"Search...",className:"bg-nova-input border-none rounded-lg px-4 py-2 text-white",tabIndex:-1})}),e.jsxs("main",{id:"content",className:"p-8",tabIndex:-1,children:[e.jsx("h1",{className:"text-xl font-bold text-white",children:"Main Content"}),e.jsx("p",{className:"text-text-muted mt-2",children:"Tab through to see multiple skip links. Each one appears at a different horizontal position."})]})]})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    targetId: 'main-content',
    children: 'Skip to main content'
  },
  render: args => <div className="min-h-screen bg-nova-bg">
      {/* Skip link is the first focusable element */}
      <SkipLink {...args} />
      
      {/* Mock navigation */}
      <nav className="p-4 border-b border-border-subtle bg-nova-secondary">
        <ul className="flex gap-4 text-text-muted">
          <li><a href="#" className="hover:text-white">Home</a></li>
          <li><a href="#" className="hover:text-white">About</a></li>
          <li><a href="#" className="hover:text-white">Contact</a></li>
        </ul>
      </nav>
      
      {/* Main content */}
      <main id="main-content" className="p-8" tabIndex={-1}>
        <h1 className="text-2xl font-bold text-white mb-4">Main Content</h1>
        <p className="text-text-muted">
          Press Tab to focus the skip link. It will appear at the top-left of the page.
          Press Enter to skip navigation and jump here.
        </p>
      </main>
    </div>
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    targetId: 'article-content',
    children: 'Jump to article'
  },
  render: args => <div className="min-h-screen bg-nova-bg">
      <SkipLink {...args} />
      
      <header className="p-4 border-b border-border-subtle bg-nova-secondary">
        <nav className="flex gap-4 text-text-muted">
          <a href="#" className="hover:text-white">Articles</a>
          <a href="#" className="hover:text-white">Categories</a>
          <a href="#" className="hover:text-white">Tags</a>
        </nav>
      </header>
      
      <article id="article-content" className="p-8 max-w-2xl" tabIndex={-1}>
        <h1 className="text-2xl font-bold text-white mb-4">Article Title</h1>
        <p className="text-text-muted">
          This demonstrates a skip link with custom text targeting a specific article.
        </p>
      </article>
    </div>
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="min-h-screen bg-nova-bg">
      <SkipLink targetId="navigation" className="focus:top-4 focus:left-4">
        Skip to navigation
      </SkipLink>
      <SkipLink targetId="search" className="focus:top-4 focus:left-48">
        Skip to search
      </SkipLink>
      <SkipLink targetId="content" className="focus:top-4 focus:left-80">
        Skip to content
      </SkipLink>
      
      <div className="p-4 border-b border-border-subtle bg-nova-secondary">
        <nav id="navigation" tabIndex={-1}>
          <ul className="flex gap-4 text-text-muted">
            <li><a href="#" className="hover:text-white">Link 1</a></li>
            <li><a href="#" className="hover:text-white">Link 2</a></li>
            <li><a href="#" className="hover:text-white">Link 3</a></li>
          </ul>
        </nav>
      </div>
      
      <div className="p-4">
        <input id="search" type="search" placeholder="Search..." className="bg-nova-input border-none rounded-lg px-4 py-2 text-white" tabIndex={-1} />
      </div>
      
      <main id="content" className="p-8" tabIndex={-1}>
        <h1 className="text-xl font-bold text-white">Main Content</h1>
        <p className="text-text-muted mt-2">
          Tab through to see multiple skip links. Each one appears at a different horizontal position.
        </p>
      </main>
    </div>
}`,...i.parameters?.docs?.source}}};const f=["Default","CustomText","MultipleSkipLinks"];export{n as CustomText,s as Default,i as MultipleSkipLinks,f as __namedExportsOrder,u as default};
