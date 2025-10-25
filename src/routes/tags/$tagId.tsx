import {createFileRoute} from '@tanstack/react-router'

export const Route = createFileRoute('/tags/$tagId')({
    component: TagComponent,
})

function TagComponent() {
    const {tagId} = Route.useParams()
    return <div>Post ID: {tagId}</div>
}