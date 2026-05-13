const { Telegraf } = require("telegraf");
const { pipeline } = require("stream/promises");
require("dotenv").config();

const TOKEN = process.env.TOKEN
const bot = new Telegraf(TOKEN);

const fs = require('fs');
const fsP = require('fs/promises');
const path = require('path');

bot.start((ctx) => ctx.reply("Hello boss."));

// bot.hears("hi", (ctx) => ctx.reply("Hello."));

bot.command("inventory", (ctx) => {
    ctx.reply("under construction...")
});

bot.on('message', async (ctx)=>{
    const msg = await ctx.message;
    const song = msg.audio;

    // audio details
    const file_id = song.file_id;
    const name = song.file_name
    const artist = song.performer
    const folder_path = path.join(__dirname, artist) // put the media/music folder here.
    const link = await ctx.telegram.getFileLink(file_id); // gets the downloadable link to the file using file id.
    
    await ctx.reply(`Downloading: ${song.file_name}`)

    try {
        const stats = await fsP.stat(folder_path);

        if (stats.isDirectory()) {
            await ctx.reply(`Artist ${artist} Exists, saving to artist.`)
        }
    }

    catch{
        await ctx.reply(`Artist ${artist} doesn't exist, creating new directory.`)
        await fsP.mkdir(folder_path, { recursive: true });
    }

    const res = await fetch(link);
    const full_path = `./${artist}/${name}`

    await pipeline(
        res.body,
        fs.createWriteStream(full_path)
    );


    await ctx.reply(`Saved to server: ${song.file_name}`);
})

bot.launch();

//test



// .stat is in fsp or in fs/promises
