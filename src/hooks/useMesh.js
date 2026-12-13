import useAsync from './useAsync'
import { getMesh } from '@/api/results'
import { loadMesh } from '@/utils/loadMesh'

export default function useMesh(parcelId, version = 0) {
  return useAsync(() => getMesh(parcelId).then(loadMesh), [parcelId, version])
}
