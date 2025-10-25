import {createFileRoute} from '@tanstack/react-router'

export const Route = createFileRoute('/fieldTypes_/$fieldTypeId/edit')({
    component: FieldTypeEditComponent,
})

function FieldTypeEditComponent() {
    const {fieldTypeId} = Route.useParams()
    return <div>Edit Pub ID: {fieldTypeId}</div>
}