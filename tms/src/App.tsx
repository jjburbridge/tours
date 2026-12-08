import {SanityApp} from '@sanity/sdk-react'
import {Flex, Spinner} from '@sanity/ui'
import {TranslationDashboard} from './components/TranslationDashboard'
import {resources} from './resources'
import {SanityUI} from './SanityUI'

function Loading() {
  return (
    <Flex justify="center" align="center" height="fill">
      <Spinner />
    </Flex>
  )
}

function App() {
  return (
    <SanityUI>
      <SanityApp config={[resources.production]} fallback={<Loading />}>
        <TranslationDashboard />
      </SanityApp>
    </SanityUI>
  )
}

export default App
