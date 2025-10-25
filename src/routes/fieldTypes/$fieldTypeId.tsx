import {createFileRoute} from '@tanstack/react-router'

export const Route = createFileRoute('/fieldTypes/$fieldTypeId')({
    component: FieldTypeComponent,
})

function FieldTypeComponent() {
    const {fieldTypeId} = Route.useParams()
    return <div>Post ID: {fieldTypeId}</div>
}