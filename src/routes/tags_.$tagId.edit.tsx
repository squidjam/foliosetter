import {createFileRoute} from '@tanstack/react-router'

export const Route = createFileRoute('/tags_/$tagId/edit')({
    component: TagEditComponent,
})

function TagEditComponent() {
    const {tagId} = Route.useParams()
    return <div>Edit Pub ID: {tagId}</div>
}