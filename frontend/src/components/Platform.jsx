const Platform = ({platform, setPlatform}) => {

    const handleClick = () => {
        setPlatform(platform === "pinata" ? "thirdweb" : "pinata")
    }
    
    return (
        <div className="theme-toggle" onClick={handleClick}>
            {platform === "pinata" ? "pinata" : "thirdweb"}
        </div>
    )
}

export default Platform