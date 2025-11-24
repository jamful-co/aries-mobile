//
//  PhotoModule.swift
//  AriesMobile
//
//  Created by Daniel Jung on 2023/09/27.
//

import Foundation
import Photos
import PhotosUI

@objc(PhotoModule)
class PhotoModule: RCTEventEmitter, PHPhotoLibraryChangeObserver, UIAdaptivePresentationControllerDelegate {
  var fetchResult = PHFetchResult<PHAsset>()
  var presentedViewController = RCTPresentedViewController()
  var isObserverRegistered = false

  @objc override static func requiresMainQueueSetup() -> Bool {
    return true
  }

  @objc override func supportedEvents() -> [String]! {
    return ["UpdateSelectedImages"]
  }
  
  func photoLibraryDidChange(_ changeInstance: PHChange) {
    DispatchQueue.main.async {
      guard let changes = changeInstance.changeDetails(for: self.fetchResult) else {
        return
      }
      
      var selectedImages: [[String: Any]] = []
      
      changes.fetchResultAfterChanges.enumerateObjects { (asset, _, _) in
        // 이미지만 처리한다
        if (asset.mediaType != .image) {
          return
        }
        
        let assetResources: [PHAssetResource] = PHAssetResource.assetResources(for: asset)
        if (assetResources.isEmpty) {
          return
        }
        
        let resource: PHAssetResource = assetResources.first!
        var originalFilename = resource.originalFilename
        let uniformMimeType = resource.uniformTypeIdentifier
        var filePath = ""

        // heic 인 경우에는 jpeg 로 변환을 한다.
        if (uniformMimeType == "public.heic") {
          let fileManager = FileManager.default

          let requestOptions = PHImageRequestOptions()
          requestOptions.isSynchronous = true
          requestOptions.isNetworkAccessAllowed = true
          requestOptions.version = .unadjusted
          requestOptions.deliveryMode = .highQualityFormat


          PHImageManager().requestImage(for: asset, targetSize: PHImageManagerMaximumSize, contentMode: .default, options: requestOptions) { (image, info) in
            guard let image = image else {
              return
            }
            
            originalFilename = originalFilename.replacingOccurrences(of: "HEIC", with: "JPEG", options: .caseInsensitive)
            let imageData = image.jpegData(compressionQuality: 1.0)
            let fullPath = fileManager.temporaryDirectory.appendingPathComponent(originalFilename).path
            
            if (fileManager.createFile(atPath: fullPath, contents: imageData, attributes: nil)) {
              let fileSize = try? FileManager.default.attributesOfItem(atPath: fullPath)[FileAttributeKey.size] as? UInt64
              
              selectedImages.append([
                "filePath": fullPath,
                "fileName": originalFilename,
                "height": image.size.height,
                "width": image.size.width,
                "fileSize": fileSize ?? 0,
                "createdAt": asset.creationDate?.timeIntervalSince1970 ?? 0,
              ])
            } else {
              // TODO: 파일 생성 실패...왜지?
              print("실패...")
            }
          }
        }
        else {
          selectedImages.append(self.convertAssetToDictionary(asset: asset))
        }
      }

      self.sendEvent(withName: "UpdateSelectedImages", body: [
        "images": selectedImages.sorted {
          return $0["createdAt"] as! TimeInterval  > $1["createdAt"] as! TimeInterval
        }
      ])
    }
  }

  // MARK: - Exported methods to JavaScript
  
  @objc
  public func openLimitedLibraryPicker() {
    if #available(iOS 14, *) {
      if (!isObserverRegistered) {
        PHPhotoLibrary.shared().register(self)
        isObserverRegistered = true
      }
      
      let fetchOptions = PHFetchOptions()
      self.fetchResult = PHAsset.fetchAssets(with: fetchOptions)

      PHPhotoLibrary.shared().presentLimitedLibraryPicker(from: presentedViewController!)
    }
  }
  
  @objc
  public func registerObserver() {
    PHPhotoLibrary.shared().register(self)
    isObserverRegistered = true
  }
  
  func convertAssetToDictionary(asset: PHAsset) -> Dictionary<String, Any> {
    var result: Dictionary<String, Any> = [:]
    
    let resource = PHAssetResource.assetResources(for: asset).first
    
    result["filePath"] = "ph://\(asset.localIdentifier)"
    result["fileName"] = resource?.originalFilename ?? ""
    result["fileSize"] = resource?.value(forKey: "fileSize")
    result["width"] = asset.pixelWidth
    result["height"] = asset.pixelHeight
    result["createdAt"] = asset.creationDate?.timeIntervalSince1970 ?? 0
    
    return result
  }
}
