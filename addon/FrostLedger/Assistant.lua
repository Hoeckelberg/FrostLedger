local _, ledger = ...
local ready = false
local seenLoot = {}
local function options()
    FrostLedgerOptions = FrostLedgerOptions or {}
    return FrostLedgerOptions
end

-- Keep only progress, never the numerical lockout ID.
function ledger.snapshot()
    if not ready then return "" end
    local rows = {}
    local now = GetServerTime()
    for i = 1, GetNumSavedInstances() do
        local name, _, reset, _, locked, _, _, raid, _, _, total, done = GetSavedInstanceInfo(i)
        if raid and locked and reset and reset > 0 then
            local kills = {}
            if GetSavedInstanceEncounterInfo then
                for n = 1, total or 0 do
                    local ok, boss, _, dead = pcall(GetSavedInstanceEncounterInfo, i, n)
                    if ok and dead and type(boss) == "string" then kills[#kills+1] = ledger.quote(boss) end
                end
            end
            rows[#rows+1] = string.format('{"name":%s,"until":%d,"total":%d,"done":%d,"kills":[%s]}',
                ledger.quote(name), now+reset, total or 0, done or 0, table.concat(kills, ","))
        end
    end
    return ',"raidTime":'..now..',"locks":['..table.concat(rows, ",")..']'
end

local slots = {INVTYPE_HEAD=1, INVTYPE_NECK=2, INVTYPE_SHOULDER=3, INVTYPE_CHEST=5,
    INVTYPE_ROBE=5, INVTYPE_WAIST=6, INVTYPE_LEGS=7, INVTYPE_FEET=8, INVTYPE_WRIST=9,
    INVTYPE_HAND=10, INVTYPE_FINGER=11, INVTYPE_TRINKET=13, INVTYPE_CLOAK=15,
    INVTYPE_WEAPON=16, INVTYPE_WEAPONMAINHAND=16, INVTYPE_2HWEAPON=16,
    INVTYPE_HOLDABLE=17, INVTYPE_RANGEDRIGHT=18, INVTYPE_RANGED=18}
local function family(id)
    if not id then return end
    if id>=16682 and id<=16689 then return "Magister",3,18 end
    if id>=226929 and id<=226936 then return "Sorcerer",6,23 end
    if id>=280450 and id<=280455 then return "Manaflare",4,14 end
end
local function sets(replace, new)
    local counts, sp, hit = {}, 0, 0
    for slot = 1,10 do
        local id = GetInventoryItemID("player",slot)
        if slot==replace then id=new end
        local set, limit, power = family(id)
        if set then
            counts[set]=(counts[set] or 0)+1
            if counts[set]==limit then sp=sp+power end
            if set=="Manaflare" and counts[set]==2 then hit=1 end
        end
    end
    return sp,hit,counts
end

local function values(link)
    if not link then return 0,0,0,0 end
    local stats=C_Item.GetItemStats(link)
    local tip=C_TooltipInfo.GetHyperlink(link)
    if not stats or not tip or not tip.lines or #tip.lines==0 then error("pending") end
    local sp=stats.ITEM_MOD_SPELL_POWER_SHORT or stats.ITEM_MOD_SPELL_POWER
    local int=stats.ITEM_MOD_INTELLECT_SHORT or stats.ITEM_MOD_INTELLECT
    local hit,crit,school=0,0,0
    for _,line in ipairs(tip.lines) do
        local s=(line.leftText or ""):lower():gsub(",",".")
        int=int or tonumber(s:match("^%+(%d+) intell"))
        if s:find("^equip:") or s:find("^angelegt:") or s:find("^anlegen:") then
            local pct=tonumber(s:match("([%d%.]+)%s*%%"))
            if s:find("chance to hit") or s:find("trefferchance") or s:find("zu treffen") then hit=pct or hit end
            if s:find("critical strike") or s:find("kritisch") then crit=pct or crit end
            local power=tonumber(s:match("damage done by up to (%d+)") or s:match("up to (%d+)") or s:match("bis zu (%d+)"))
            if power and not (s:find(" for %d+") or s:find(" sek") or s:find("chance")) then
                if s:find("frost") or s:find("arcane") or s:find("arkan") then
                    if options().frost and s:find("frost") or not options().frost and (s:find("arcane") or s:find("arkan")) then school=power end
                elseif s:find("magical spells") or s:find("magische") or s:find("zauberschaden") then sp=sp or power end
            end
        end
    end
    return (sp or 0)+school,int or 0,hit,crit
end

local function compare(tip,data)
    if options().tipsOff or (tip~=GameTooltip and tip~=ItemRefTooltip) then return end
    local _,link=tip:GetItem()
    if not link then return end
    local id=tonumber(link:match("item:(%d+)"))
    local loc=select(9,C_Item.GetItemInfo(link))
    local slot=slots[loc]
    if not slot or not ledger.targets[id] then return end
    local function worn(n) return GetInventoryItemLink("player",n) end
    local two=worn(16) and select(9,C_Item.GetItemInfo(worn(16)))=="INVTYPE_2HWEAPON"
    if two and (slot==17 or (slot==16 and loc~="INVTYPE_2HWEAPON")) then
        tip:AddLine("Frost Ledger · Einhand + Nebenhand im Optimierer prüfen",.6,.8,1,true)
        return
    end
    local pair=slot==11 or slot==13
    if GetInventoryItemID("player",slot)==id or pair and GetInventoryItemID("player",slot+1)==id then return end
    local sp,int,hit,crit=values(link)
    local before,bHit=sets()
    local after,aHit,counts=sets(slot,id)
    local lines={}
    for n=slot,slot+(pair and 1 or 0) do
        local s,i,h,c=values(worn(n))
        if loc=="INVTYPE_2HWEAPON" then
            local os,oi,oh,oc=values(worn(17))
            s,i,h,c=s+os,i+oi,h+oh,c+oc
        end
        lines[#lines+1]=string.format("%s%+d SP   %+d Int   %+.1f%% Hit   %+.1f%% Krit",
            pair and (n-slot+1)..": " or "",sp-s+after-before,int-i,hit-h+aHit-bHit,crit-c)
    end
    tip:AddLine("Frost Ledger · "..(options().frost and "Frost" or "Arkan").." · passiv",.55,.82,1)
    for _,line in ipairs(lines) do tip:AddLine(line,1,1,1,true) end
    local set=family(id)
    if set then tip:AddLine(set.." × "..counts[set],.85,.75,1) end
    if before~=after or bHit~=aHit then
        local loss=after<before or aHit<bHit
        tip:AddLine(string.format("Set inkl. %+d SP / %+d%% Hit",after-before,aHit-bHit),loss and 1 or .4,loss and .4 or 1,.4)
    end
end

local function loot()
    if options().mute then return end
    for n=1,GetNumLootItems() do
        local link=GetLootSlotLink(n)
        local id=link and tonumber(link:match("item:(%d+)"))
        if ledger.targets[id] and not seenLoot[id] then
            seenLoot[id]=true
            print("|cff8ddfffFrost Ledger · Guide-Ziel:|r "..link)
        end
    end
end
local events=CreateFrame("Frame")
for _,event in ipairs({"PLAYER_ENTERING_WORLD","UPDATE_INSTANCE_INFO","LOOT_OPENED","LOOT_READY","LOOT_CLOSED"}) do
    pcall(events.RegisterEvent,events,event)
end
events:SetScript("OnEvent",function(_,event)
    if event=="UPDATE_INSTANCE_INFO" then ready=true
    elseif event=="PLAYER_ENTERING_WORLD" then
        if RequestRaidInfo then pcall(RequestRaidInfo) end
    elseif event=="LOOT_CLOSED" then seenLoot={}
    else pcall(loot) end
end)
if TooltipDataProcessor and TooltipDataProcessor.AddTooltipPostCall and Enum and Enum.TooltipDataType then
    TooltipDataProcessor.AddTooltipPostCall(Enum.TooltipDataType.Item,function(tip,data) pcall(compare,tip,data) end)
end
function ledger.command(msg)
    local o=options()
    if msg=="frost" or msg=="arcane" then o.frost=msg=="frost"
    elseif msg=="loot" then o.mute=not o.mute
    elseif msg=="tips" then o.tipsOff=not o.tipsOff
    elseif msg~="help" then return false end
    print("Frost Ledger · "..(o.frost and "Frost" or "Arkan").." · Loot "..(o.mute and "aus" or "an").." · Tipps "..(o.tipsOff and "aus" or "an"))
    print("/fledger [arcane | frost | loot | tips] · Ohne Zusatz: Export")
    return true
end
