import PageStub from '../../components/ui/PageStub/PageStub'
import { navigation } from '../../data/navigation'

const { index, label } = navigation.find((item) => item.path === '/about')

function About() {
  return <PageStub index={index} label={label} />
}

export default About
