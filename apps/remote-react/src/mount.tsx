// Must stay the first import: installs React Fast Refresh in dev, since a non-React host page
// never runs this remote's index.html preamble. Compiles to an empty module in builds.
import '@vitejs/plugin-react/preamble'
import { createRoot } from 'react-dom/client'
import { Recommendations } from './Recommendations'

export function mount(el: HTMLElement, props: { userId?: string } = {}) {
  const root = createRoot(el)
  root.render(<Recommendations {...props} />)
  return () => root.unmount()
}
