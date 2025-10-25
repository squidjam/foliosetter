import { createFileRoute } from '@tanstack/react-router'
import { New } from "../../components/PublicationTypes";

export const Route = createFileRoute('/publicationTypes/new')({
	component: PublicationTypeEditComponent,
})

function PublicationTypeEditComponent() {
	return (
		<div>
			<New/>
		</div>
	);
}
