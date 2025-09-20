import { select } from "@inquirer/prompts";
import { Client } from "@modelcontextprotocol/sdk/client";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { run } from "node:test";
import { promise } from "zod/v4";


const mcp = new Client({
    name:"test-client",
    version:"1.0.0",
    capabilities:{ sampling:{} }

})

const transport= new StdioClientTransport({
    command:"node",
    args:["build/server.js"],
    stderr:"ignore" 
})


async function main() {
    await mcp.connect(transport)
    const [] = await Promise.all([
        mcp.listPrompts(),
        mcp.listResourceTemplates(),
        mcp.listResources(),
        mcp.listTools()
    ])
    console.log("Connected")
    
}


main()