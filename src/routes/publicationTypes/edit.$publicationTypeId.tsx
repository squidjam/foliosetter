import {createFileRoute} from '@tanstack/react-router'
import {Edit} from '../../components/PublicationTypes'

export const Route = createFileRoute('/publicationTypes/edit/$publicationTypeId')({
	component: PublicationTypeEditComponent,
})

const mockData = {
	name: 'Test',
	description: 'Desc',
	listTemplate: true,
	detailTemplate: true,
	printTemplate: false,
	rssTemplate: true,
	blockTemplate: false,
	searchTemplate: false,
	numberOfPublicationsToShow: 10,
	firstSortingField: 'name',
	secondSortingField: 'date',
	thirdSortingField: ''
}

function PublicationTypeEditComponent() {
	const {publicationTypeId} = Route.useParams()
	return (
		<div>
			<Edit publicationTypeId={publicationTypeId} formData={mockData}/>
		</div>
	)
}