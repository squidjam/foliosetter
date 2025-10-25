import {createFileRoute} from '@tanstack/react-router'

export const Route = createFileRoute('/categories_/$categoryId/edit')({
    component: CategoryEditComponent,
})

function CategoryEditComponent() {
    const {categoryId} = Route.useParams()
    return <div>Edit Pub ID: {categoryId}</div>
}