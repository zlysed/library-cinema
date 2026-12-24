local logger     = require("logger")
local millennium = require("millennium")
local http       = require("http")

---@ffi
--- Fetches public store data (description and trailers) for one game.
--- Runs here because the store API does not allow cross-origin requests from the Steam UI.
---@param appid number
---@param language string
---@return string
function getStoreInfo(appid, language)
    local id = math.floor(tonumber(appid) or 0)
    if id <= 0 then return "" end
    local lang = tostring(language or ""):match("^%a+$") or "english"
    local url = string.format(
        "https://store.steampowered.com/api/appdetails?appids=%d&filters=basic,movies&l=%s", id, lang)
    local response, err = http.get(url, { timeout = 8 })
    if not response or response.status ~= 200 then
        logger:warn("Store lookup failed for " .. id .. ": " .. tostring(err or (response and response.status)))
        return ""
    end
    return response.body
end

local function on_load()
    logger:info("Library Cinema loaded (Millennium " .. millennium.version() .. ")")
    millennium.ready()
end

local function on_unload()
    logger:info("Library Cinema unloaded")
end

return { on_load = on_load, on_unload = on_unload }
