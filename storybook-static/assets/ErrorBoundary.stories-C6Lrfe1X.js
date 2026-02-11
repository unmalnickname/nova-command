import{j as r,c as x}from"./cn-B2basOrb.js";import{r as s}from"./iframe-BOPWtB8I.js";import{T as f}from"./triangle-alert-B1hhJeGD.js";import{c as y}from"./createLucideIcon-bxHlAGR8.js";import{H as E}from"./house-DhbIdbUq.js";import{B as a}from"./Button-qO55PykB.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";const v=[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]],w=y("refresh-cw",v);class d extends s.Component{constructor(e){super(e),this.state={hasError:!1,error:null}}static getDerivedStateFromError(e){return{hasError:!0,error:e}}componentDidCatch(e,c){this.props.onError?.(e,c)}handleReset=()=>{this.setState({hasError:!1,error:null}),this.props.onReset?.()};handleGoHome=()=>{window.location.href="/"};render(){return this.state.hasError?this.props.fallback?this.props.fallback:r.jsxs("div",{className:x("flex flex-col items-center justify-center min-h-[400px] p-8 bg-nova-secondary rounded-xl border border-border-subtle",this.props.className),children:[r.jsx("div",{className:"size-16 rounded-full bg-accent-danger/20 flex items-center justify-center mb-4",children:r.jsx(f,{className:"h-8 w-8 text-accent-danger"})}),r.jsx("h2",{className:"text-xl font-bold text-white mb-2",children:"Something went wrong"}),r.jsx("p",{className:"text-text-muted text-center max-w-md mb-6",children:"An unexpected error occurred. Please try again or return to the home page."}),this.state.error&&r.jsx("div",{className:"w-full max-w-md mb-6 p-3 bg-nova-bg rounded-lg border border-border-subtle",children:r.jsx("p",{className:"text-xs font-mono text-accent-danger truncate",children:this.state.error.message})}),r.jsxs("div",{className:"flex items-center gap-3",children:[r.jsxs("button",{onClick:this.handleReset,className:"flex items-center gap-2 px-4 py-2 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg transition-colors",children:[r.jsx(w,{className:"h-4 w-4"}),"Try Again"]}),r.jsxs("button",{onClick:this.handleGoHome,className:"flex items-center gap-2 px-4 py-2 bg-nova-input hover:bg-nova-hover text-text-muted hover:text-white rounded-lg transition-colors",children:[r.jsx(E,{className:"h-4 w-4"}),"Go Home"]})]})]}):this.props.children}}function g({children:t,resetKeys:e,...c}){const[o,n]=s.useState(0);return s.useEffect(()=>{n(i=>i+1)},e),r.jsx(d,{onReset:()=>n(i=>i+1),...c,children:t},o)}d.__docgenInfo={description:"",methods:[{name:"handleReset",docblock:null,modifiers:[],params:[],returns:null},{name:"handleGoHome",docblock:null,modifiers:[],params:[],returns:null}],displayName:"ErrorBoundary",props:{children:{required:!0,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:""},fallback:{required:!1,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:""},onError:{required:!1,tsType:{name:"signature",type:"function",raw:"(error: Error, errorInfo: React.ErrorInfo) => void",signature:{arguments:[{type:{name:"Error"},name:"error"},{type:{name:"ReactErrorInfo",raw:"React.ErrorInfo"},name:"errorInfo"}],return:{name:"void"}}},description:""},onReset:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},className:{required:!1,tsType:{name:"string"},description:""}}};g.__docgenInfo={description:"",methods:[],displayName:"ErrorBoundaryWrapper",props:{resetKeys:{required:!1,tsType:{name:"Array",elements:[{name:"unknown"}],raw:"unknown[]"},description:""}},composes:["Omit"]};const L={title:"Atoms/ErrorBoundary",component:d,parameters:{layout:"centered",docs:{description:{component:"Error Boundary component that catches JavaScript errors in child components and displays a fallback UI instead of crashing the app."}}},tags:["autodocs"]},p=({shouldThrow:t})=>{if(t)throw new Error("This is a test error!");return r.jsx("div",{className:"p-4 bg-nova-secondary rounded-lg text-white",children:"Everything is working fine!"})},l={render:()=>{const[t,e]=s.useState(!1);return r.jsxs("div",{className:"space-y-4",children:[r.jsxs("div",{className:"flex gap-2",children:[r.jsx(a,{onClick:()=>e(!1),variant:"secondary",children:"Reset"}),r.jsx(a,{onClick:()=>e(!0),variant:"danger",children:"Trigger Error"})]}),r.jsx(d,{onReset:()=>e(!1),children:r.jsx(p,{shouldThrow:t})})]})}},m={render:()=>{const[t,e]=s.useState(!1);return r.jsxs("div",{className:"space-y-4",children:[r.jsxs("div",{className:"flex gap-2",children:[r.jsx(a,{onClick:()=>e(!1),variant:"secondary",children:"Reset"}),r.jsx(a,{onClick:()=>e(!0),variant:"danger",children:"Trigger Error"})]}),r.jsx(d,{fallback:r.jsxs("div",{className:"p-6 bg-accent-primary/10 border border-accent-primary/30 rounded-lg text-center",children:[r.jsx("h3",{className:"text-accent-primary font-semibold mb-1",children:"Custom Error UI"}),r.jsx("p",{className:"text-text-muted text-sm",children:"Something went wrong, but we handled it gracefully."})]}),children:r.jsx(p,{shouldThrow:t})})]})}},u={render:()=>{const[t,e]=s.useState(0),[c,o]=s.useState(!1);return r.jsxs("div",{className:"space-y-4",children:[r.jsxs("div",{className:"flex gap-2",children:[r.jsx(a,{onClick:()=>{o(!1),e(n=>n+1)},variant:"secondary",children:"Reset"}),r.jsx(a,{onClick:()=>o(!0),variant:"danger",children:"Trigger Error"})]}),r.jsx(g,{resetKeys:[t],children:r.jsx(p,{shouldThrow:c})})]})}},h={render:()=>{const[t,e]=s.useState([]),[c,o]=s.useState(!1);return r.jsxs("div",{className:"space-y-4",children:[r.jsxs("div",{className:"flex gap-2",children:[r.jsx(a,{onClick:()=>o(!1),variant:"secondary",children:"Reset"}),r.jsx(a,{onClick:()=>o(!0),variant:"danger",children:"Trigger Error"})]}),r.jsx(d,{onError:n=>e(i=>[...i,n.message]),onReset:()=>o(!1),children:r.jsx(p,{shouldThrow:c})}),t.length>0&&r.jsxs("div",{className:"p-3 bg-nova-input rounded-lg",children:[r.jsx("h4",{className:"text-xs font-semibold text-text-muted mb-1",children:"Error Log:"}),t.map((n,i)=>r.jsx("div",{className:"text-xs text-accent-danger font-mono",children:n},i))]})]})}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [throwError, setThrowError] = useState(false);
    return <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => setThrowError(false)} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundary onReset={() => setThrowError(false)}>
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundary>
      </div>;
  }
}`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [throwError, setThrowError] = useState(false);
    return <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => setThrowError(false)} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundary fallback={<div className="p-6 bg-accent-primary/10 border border-accent-primary/30 rounded-lg text-center">
              <h3 className="text-accent-primary font-semibold mb-1">Custom Error UI</h3>
              <p className="text-text-muted text-sm">Something went wrong, but we handled it gracefully.</p>
            </div>}>
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundary>
      </div>;
  }
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [resetKey, setResetKey] = useState(0);
    const [throwError, setThrowError] = useState(false);
    return <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => {
          setThrowError(false);
          setResetKey(k => k + 1);
        }} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundaryWrapper resetKeys={[resetKey]}>
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundaryWrapper>
      </div>;
  }
}`,...u.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [errorLog, setErrorLog] = useState<string[]>([]);
    const [throwError, setThrowError] = useState(false);
    return <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => setThrowError(false)} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundary onError={error => setErrorLog(prev => [...prev, error.message])} onReset={() => setThrowError(false)}>
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundary>
        {errorLog.length > 0 && <div className="p-3 bg-nova-input rounded-lg">
            <h4 className="text-xs font-semibold text-text-muted mb-1">Error Log:</h4>
            {errorLog.map((msg, i) => <div key={i} className="text-xs text-accent-danger font-mono">{msg}</div>)}
          </div>}
      </div>;
  }
}`,...h.parameters?.docs?.source}}};const I=["Default","WithCustomFallback","WithWrapper","ErrorCallback"];export{l as Default,h as ErrorCallback,m as WithCustomFallback,u as WithWrapper,I as __namedExportsOrder,L as default};
