import {createFileRoute} from '@tanstack/react-router'

export const Route = createFileRoute('/categories/$categoryId')({
    component: CategoryComponent,
})

function CategoryComponent() {
    const {categoryId} = Route.useParams()
    return <div>Post ID: {categoryId}</div>
}