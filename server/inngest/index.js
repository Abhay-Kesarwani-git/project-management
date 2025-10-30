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


// Create an empty array where we'll export future Inngest functions
export const functions = [syncUserCreation , syncUserDeletion, syncUserUpdattion];