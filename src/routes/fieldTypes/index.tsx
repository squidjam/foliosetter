import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/fieldTypes/')({
    component: FieldTypesIndex,
})

function FieldTypesIndex() {
    return <div className="p-2">Hello from FieldTypes!</div>
}