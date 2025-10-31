import { Inngest } from "inngest";
import prisma from "../configs/Prisma.js";

// Create a client to send and receive events
export const inngest = new Inngest({ id: "TaskOrbit" });


//Ingest function to save user data to database 
const syncUserCreation = inngest.createFunction(
    {id: "sync-user-creation"},
    {event : 'clerk/user.created'},
    async ({event}) => {
        const {data} = event;
        await prisma.user.create({
            data: {
                id: data.id,
                email: data?.email_addresses[0]?.email_address,
                name: data?.first_name + " " + data?.last_name,
                image: data?.image_url
            }
        })
    }
);

const syncUserDeletion = inngest.createFunction(
    {id: "sync-user-deletion"},
    {event : 'clerk/user.deleted'},
    async ({event}) => {
        const {data} = event;
        await prisma.user.delete({
            where: {
                id: data.id
            },
            data: {
                email: data?.email_addresses[0]?.email_address,
                name: data?.first_name + " " + data?.last_name,
                image: data?.image_url
            }
        })
    }

)

const syncUserUpdattion = inngest.createFunction(
    {id: "sync-user-updation"},
    {event : 'clerk/user.updated'},
    async ({event}) => {
        const {data} = event;
        await prisma.user.delete({
            where: {
                id: data.id
            }
        })
    }

)


const syncWorkSpaceCreation = inngest.createFunction(
    {id : 'sync-workspace-creation'},
    {event : 'clerk/workspace.created'},
    async ({event}) => {
        const {data} = event;
        await prisma.workspace.create({
            data: {
                id: data.id,
                name: data.name,
                slug: data.slug,
                ownerId: data.created_by,
                image_url: data.image_url
            }
        })

        //Add Creator as admin member
        await prisma.workspaceMember.create({
            data: {
                userId: data.created_by,
                workspaceId: data.id,
                role: "ADMIN"
            }
        })
    }
)

//Ingest function to update workspace 

const syncWorkSpaceUpdation = inngest.createFunction(
    {id : 'sync-workspace-updation'},
    {event : 'clerk/workspace.updated'},
    async ({event}) => {
        const {data} = event;
        await prisma.workspace.update({
            where: {
                id: data.id
            },
            data: {
                name: data.name,
                slug: data.slug,
                image_url: data.image_url
            }
        })
    }
)

//Inngest function to delete workspace 

const syncWorkspaceDeletion = inngest.createFunction(
    {id : 'sync-workspace-deletion'},
    {event : 'clerk/workspace.deleted'},
    async ({event}) => {
        const {data} = event;
        await prisma.workspace.delete({
            where: {
                id: data.id
            }
        })
    }
)


//Inngest function to add member to workspace

const syncWorkspaceMemberCreation = inngest.createFunction(
    {id : 'sync-workspace-member-creation'},
    {event : 'clerk/organizationInvitation.accepted'},
    async ({event}) => {
        const {data} = event;
        await prisma.workspaceMember.create({
            data: {
                userId: data.user_id,
                workspaceId: data.organization_id,
                role: String(data.role_name).toUpperCase()
            }
        })
    }
)


// Create an empty array where we'll export future Inngest functions
export const functions = [
    syncUserCreation , 
    syncUserDeletion, 
    syncUserUpdattion , 
    syncWorkSpaceCreation, 
    syncWorkSpaceUpdation, 
    syncWorkspaceDeletion , 
    syncWorkspaceMemberCreation];