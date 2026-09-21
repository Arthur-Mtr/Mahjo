import PageStub from '../../components/ui/PageStub/PageStub'
import { navigation } from '../../data/navigation'

const { index, label } = navigation.find((item) => item.path === '/videos')

function Videos() {
  return <PageStub index={index} label={label} />
}

export default Videos
