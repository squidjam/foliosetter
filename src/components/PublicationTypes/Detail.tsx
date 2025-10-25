// Detail.tsx

import { Route } from "../../routes/publicationTypes/$publicationTypeId.tsx";

export const Detail = () => {
	const {publicationTypeId} = Route.useParams()
	return (
		<div>Publication Type ID: {publicationTypeId}</div>
	)
}
