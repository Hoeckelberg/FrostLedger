local hooks,items,messages={},{[1]=16686,[9]=16683},{}
local ledger={}
local log=print
print=function(s) messages[#messages+1]=s end
function CreateFrame()
    return {RegisterEvent=function()end,SetScript=function(_,name,fn) hooks[name]=fn end}
end
SlashCmdList={}
Enum={TooltipDataType={Item=1}}
TooltipDataProcessor={AddTooltipPostCall=function(_,fn) hooks.tooltip=fn end}
GameTooltip={GetItem=function()return "Gloves","item:16684" end,AddLine=function(_,s)print(s)end}
function GetInventoryItemID(_,n)return items[n]end
function GetInventoryItemLink(_,n)if items[n] then return "item:"..items[n] end end
C_Item={GetItemInfo=function()return "Gloves",0,0,0,0,0,0,0,"INVTYPE_HAND" end,
 GetItemStats=function()return {ITEM_MOD_SPELL_POWER_SHORT=7}end}
C_TooltipInfo={GetHyperlink=function()return {lines={{leftText="+14 Intellect"}}}end}
function GetNumLootItems()return 1 end
function GetLootSlotLink()return "item:16684" end
function GetNumSavedInstances()return 1 end
function GetServerTime()return 1700000000 end
function GetSavedInstanceInfo()return "Onyxia",555,3600,1,true,false,0,true,40,"",1,1 end
function GetSavedInstanceEncounterInfo()return "Onyxia",1,true end
assert(loadfile("addon/FrostLedger/Assistant.lua"))("FrostLedger",ledger)
assert(loadfile("addon/FrostLedger/FrostLedger.lua"))("FrostLedger",ledger)
assert(ledger.snapshot()=="")
hooks.OnEvent(nil,"UPDATE_INSTANCE_INFO")
local json=ledger.snapshot()
function UnitName()return "Test" end
function UnitLevel()return 60 end
function GetLocale()return "enUS" end
function GetRealmName()return "TestRealm" end
assert(ledger.capture({}):find('"addonVersion":"1.8.0"',1,true))
assert(SLASH_FROSTLEDGER1=="/fledger" and SLASH_FROSTLEDGER3=="/mageatlas")
assert(json:find("1700003600") and json:find('"kills":%["Onyxia"%]') and not json:find("555"))
hooks.OnEvent(nil,"LOOT_READY")
hooks.OnEvent(nil,"LOOT_OPENED")
assert(#messages==1)
hooks.tooltip(GameTooltip,{})
assert(table.concat(messages):find("%+25 SP"),table.concat(messages))
assert(table.concat(messages):find("Magister × 3"))
ledger.command("tips")
local size=#messages
hooks.tooltip(GameTooltip,{})
assert(#messages==size)
log("Tooltip, set, loot and lockout OK")
