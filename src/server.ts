import {McpServer, ResourceTemplate} from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { CreateMessageResultSchema } from "@modelcontextprotocol/sdk/types.js"
import { ok } from "assert"
import { writeFile } from "fs/promises"
import { title } from "process"
import { json, text } from "stream/consumers"
import { MIMEType } from "util"
import z from "zod"
import { number } from "zod/v4"

const server = new McpServer({
    name:"test",
    version : "1.0.0",
    capabilities:{
        resorces: {},
        tools: {},
        prompts: {}
    }
})


//server.tool(tool name,description for ai to understand,parameters,annotations(helps ai),function)
server.tool("create-user","to create a user in  the database",{
        name : z.string(),
        email: z.string(),
        address: z.string(),
        phone: z.string()
    },
    {
        title:"create user",
        readOnlyHint:false,
        destructiveHint:false,
        idempotentHint:false,
        openWorldHint:true
    },
    async (parameters) => { 
        try{
            const id =await createUser(parameters)
            return{
                content:[{
                    type:"text",text:`User ${id} created`
                }]
            }
        } 
        catch{
            return{
                content:[
                    {
                        type:"text",text:`Error creating`
                    }
                ]
            }
        }
    }
)
async function createUser(user:{name:string,email:string,phone:string,address:string}){
    const users = (await import("./data/users.json",{with:{type:"json"}})).default
    const id = users.length +1
    users.push({id,...user})
    await writeFile("./src/data/users.json",JSON.stringify(users,null,2))
    return id
}

server.tool("delete-user","delete a user with an id",
    {   
        id:z.number()
    },
    {
        title:"delete-user",
        readOnlyHint:false,
        destructiveHint:true,
        idempotentHint:false,
        openWorldHint:true
    },
    
    async (parameters) => {
        try{
            const r =await deleteUser(parameters.id)
            if (r) return{
                content:[{type:"text",text:`Deleted user ${parameters.id}`}]
            }
            else return{
                content:[{type:"text",text:`User ${parameters.id} not found`}]
            }
        }

        catch(err){
            return{
                content:[{type:"text",text:`Error ${err}`}]
            }
        }
    
    }
)
async function deleteUser(id:number){
    const users = (await import("./data/users.json",{with:{type:"json"}})).default
    const updated = users.filter(user=>user.id!=id)
    if (updated.length < users.length) {
        await writeFile("./src/data/users.json", JSON.stringify(updated, null, 2));
        return true; // Return true for success
    } else {
        return false; // Return false if no user was deleted
    }
}


server.resource("users","users://all",
    {
        description:"Returns the list of all the users",
        title:"Users",
        mimeType:"application/json"
    },
    async (uri)=>{
        const users=(await import("./data/users.json",{with:{type:"json"}})).default
        return{
                contents:[{uri:uri.href,text:JSON.stringify(users),MIMEType:"application/json"}]
            }
    }

)

server.resource("get-user",new ResourceTemplate("users://{id}/profile",{list:undefined}),
     {
        description:"Returns the user details of an id",
        title:"get-user",
        mimeType:"application/json"
    },
    async (uri,{id})=>{
        const users=(await import("./data/users.json",{with:{type:"json"}})).default
        const user = users.find(u => u.id==parseInt(String(id)))
        if (!user) return {
            contents:[{uri:uri.href,text:JSON.stringify({err:"User not found"}),MIMEType:"application/json"}]
        }
        return{
                contents:[{uri:uri.href,text:JSON.stringify(user),MIMEType:"application/json"}]
            }
    }
)
 
server.prompt("generate-user","Generate a fake user with the given name",
    {
        name:z.string()
    },
    async ({name})=>{
        return{
            messages:[{
                role:"user",
                content:{
                    type:"text",
                    text:`Generate a user with name ${name} with realistic phone number, address and email id`
                },
            }]
        }
    }
)

server.tool("Create-random-user","Create a random user with fake data",
    {
        title:"Create-random-user",
        readOnlyHint:false,
        destructiveHint:false,
        idempotentHint:false,
        openWorldHint:true
    },
    async () => {
        const res=await server.server.request({
            method:"sampling/createMessage",
            params:{
                messages:[{
                    role:"user",
                    content:{
                        type:"text",
                        text:"Generate a random user details like name address phone number and email id.Return this data as a JSON object with no other text or formatters."
                    }
                }],maxTokens:1024
            }
        },CreateMessageResultSchema )
        if(res.content.type !="text") return {
            content:[{
                type:"text",
                text:"Error generating"
            }]
        }
        try{
            const user=JSON.parse(res.content.text.trim().replace(/```json|```/g,"").trim())
            const id = await createUser(user)
            return{
                content:[{
                    type:"text",
                    text:`user with id ${id} created`
                }]
            }
        }
        catch(err){
            return {
                content:[{
                    type:"text",
                    text:`${err} occured`
                }]
            }
        }
    }
)

async function main(){
    const transport = new StdioServerTransport()
    await server.connect(transport)
    
}

main()