import {createFileRoute} from '@tanstack/react-router'
import { Detail } from "../../components/PublicationTypes";

export const Route = createFileRoute('/publicationTypes/$publicationTypeId')({
    component: Detail,
})