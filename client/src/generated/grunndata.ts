export type Maybe<T> = T | null
export type InputMaybe<T> = Maybe<T>
/** All built-in and custom scalars, mapped to their actual values */
export interface Scalars {
  ID: { input: string; output: string }
  String: { input: string; output: string }
  Boolean: { input: boolean; output: boolean }
  Int: { input: number; output: number }
  Float: { input: number; output: number }
}

export interface HMDBAgreementInfoDoc {
  __typename?: 'AgreementInfoDoc'
  expired: Scalars['String']['output']
  id: Scalars['String']['output']
  identifier?: Maybe<Scalars['String']['output']>
  label: Scalars['String']['output']
  postId?: Maybe<Scalars['String']['output']>
  postIdentifier?: Maybe<Scalars['String']['output']>
  postNr: Scalars['Int']['output']
  postTitle?: Maybe<Scalars['String']['output']>
  rank: Scalars['Int']['output']
  reference: Scalars['String']['output']
  title?: Maybe<Scalars['String']['output']>
}

export interface HMDBAttributesDoc {
  __typename?: 'AttributesDoc'
  bestillingsordning?: Maybe<Scalars['Boolean']['output']>
  compatibleWith?: Maybe<HMDBCompatibleWith>
  digitalSoknad?: Maybe<Scalars['Boolean']['output']>
  documentUrls?: Maybe<Array<HMDBDocumentUrl>>
  hasTender?: Maybe<Scalars['Boolean']['output']>
  keywords?: Maybe<Array<Scalars['String']['output']>>
  manufacturer?: Maybe<Scalars['String']['output']>
  pakrevdGodkjenningskurs?: Maybe<HMDBPakrevdGodkjenningskurs>
  produkttype?: Maybe<HMDBProdukttype>
  series?: Maybe<Scalars['String']['output']>
  shortdescription?: Maybe<Scalars['String']['output']>
  sortimentKategori?: Maybe<Scalars['String']['output']>
  tenderId?: Maybe<Scalars['String']['output']>
  text?: Maybe<Scalars['String']['output']>
  url?: Maybe<Scalars['String']['output']>
}

export interface HMDBBestillingsordning {
  __typename?: 'Bestillingsordning'
  bestillingsordning: Scalars['Boolean']['output']
  hmsnr: Scalars['String']['output']
}

export interface HMDBCompatibleWith {
  __typename?: 'CompatibleWith'
  productIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>
  seriesIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>
}

export interface HMDBDocumentUrl {
  __typename?: 'DocumentUrl'
  title: Scalars['String']['output']
  url: Scalars['String']['output']
}

export interface HMDBMediaDoc {
  __typename?: 'MediaDoc'
  priority: Scalars['Int']['output']
  source: HMDBMediaSourceType
  text?: Maybe<Scalars['String']['output']>
  type: HMDBMediaType
  uri: Scalars['String']['output']
}

export const HMDBMediaSourceType = {
  Externalurl: 'EXTERNALURL',
  Hmdb: 'HMDB',
  Import: 'IMPORT',
  Register: 'REGISTER',
  Unknown: 'UNKNOWN',
} as const

export type HMDBMediaSourceType = (typeof HMDBMediaSourceType)[keyof typeof HMDBMediaSourceType]
export const HMDBMediaType = {
  Image: 'IMAGE',
  Other: 'OTHER',
  Pdf: 'PDF',
  Video: 'VIDEO',
  Xls: 'XLS',
} as const

export type HMDBMediaType = (typeof HMDBMediaType)[keyof typeof HMDBMediaType]
export interface HMDBPakrevdGodkjenningskurs {
  __typename?: 'PakrevdGodkjenningskurs'
  isokode: Scalars['String']['output']
  kursId: Scalars['Int']['output']
  tittel: Scalars['String']['output']
}

export interface HMDBProduct {
  __typename?: 'Product'
  accessory: Scalars['Boolean']['output']
  agreements: Array<HMDBAgreementInfoDoc>
  articleName: Scalars['String']['output']
  attributes: HMDBAttributesDoc
  created: Scalars['String']['output']
  createdBy: Scalars['String']['output']
  data: Array<HMDBTechData>
  dataAsText: Scalars['String']['output']
  expired: Scalars['String']['output']
  filters: HMDBTechDataFilters
  hasAgreement: Scalars['Boolean']['output']
  hmsArtNr?: Maybe<Scalars['String']['output']>
  id: Scalars['String']['output']
  identifier: Scalars['String']['output']
  isoCategory: Scalars['String']['output']
  isoCategory22: Scalars['String']['output']
  isoCategoryText?: Maybe<Scalars['String']['output']>
  isoCategoryText22?: Maybe<Scalars['String']['output']>
  isoCategoryTextShort?: Maybe<Scalars['String']['output']>
  isoCategoryTitle?: Maybe<Scalars['String']['output']>
  isoCategoryTitle22?: Maybe<Scalars['String']['output']>
  isoCategoryTitleShort?: Maybe<Scalars['String']['output']>
  main: Scalars['Boolean']['output']
  media: Array<HMDBMediaDoc>
  productURL: Scalars['String']['output']
  productVariantURL: Scalars['String']['output']
  seriesId?: Maybe<Scalars['String']['output']>
  sparePart: Scalars['Boolean']['output']
  status: HMDBProductStatus
  supplier: HMDBProductSupplier
  supplierRef: Scalars['String']['output']
  title: Scalars['String']['output']
  updated: Scalars['String']['output']
  updatedBy: Scalars['String']['output']
}

export const HMDBProductStatus = {
  Active: 'ACTIVE',
  Deleted: 'DELETED',
  Inactive: 'INACTIVE',
} as const

export type HMDBProductStatus = (typeof HMDBProductStatus)[keyof typeof HMDBProductStatus]
export interface HMDBProductSupplier {
  __typename?: 'ProductSupplier'
  id: Scalars['String']['output']
  identifier: Scalars['String']['output']
  name: Scalars['String']['output']
}

export const HMDBProdukttype = {
  Del: 'Del',
  Hovedprodukt: 'Hovedprodukt',
  Tilbehoer: 'Tilbehoer',
} as const

export type HMDBProdukttype = (typeof HMDBProdukttype)[keyof typeof HMDBProdukttype]
export interface HMDBQuery {
  __typename?: 'Query'
  bestillingsordning: Array<HMDBBestillingsordning>
  /**  Get products by hmsArtNr (max 500 results) */
  products: Array<HMDBProduct>
}

export interface HMDBQueryBestillingsordningArgs {
  hmsnrs: Array<Scalars['String']['input']>
}

export interface HMDBQueryProductsArgs {
  hmsnrs: Array<Scalars['String']['input']>
}

export interface HMDBTechData {
  __typename?: 'TechData'
  key: Scalars['String']['output']
  unit: Scalars['String']['output']
  value: Scalars['String']['output']
}

export interface HMDBTechDataFilters {
  __typename?: 'TechDataFilters'
  beregnetBarn?: Maybe<Scalars['String']['output']>
  breddeCM?: Maybe<Scalars['Int']['output']>
  brukervektMaksKG?: Maybe<Scalars['Int']['output']>
  brukervektMinKG?: Maybe<Scalars['Int']['output']>
  dybdeCM?: Maybe<Scalars['Int']['output']>
  fyllmateriale?: Maybe<Scalars['String']['output']>
  lengdeCM?: Maybe<Scalars['Int']['output']>
  materialeTrekk?: Maybe<Scalars['String']['output']>
  setebreddeMaksCM?: Maybe<Scalars['Int']['output']>
  setebreddeMinCM?: Maybe<Scalars['Int']['output']>
  setedybdeMaksCM?: Maybe<Scalars['Int']['output']>
  setedybdeMinCM?: Maybe<Scalars['Int']['output']>
  setehoydeMaksCM?: Maybe<Scalars['Int']['output']>
  setehoydeMinCM?: Maybe<Scalars['Int']['output']>
  totalVektKG?: Maybe<Scalars['Int']['output']>
}

/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never }
export type HMDBFinnHjelpemiddelprodukterQueryVariables = Exact<{
  hmsnrs: Array<string> | string
}>

export interface HMDBFinnHjelpemiddelprodukterQuery {
  products: Array<{
    id: string
    hmsArtNr: string | null
    articleName: string
    isoCategoryTitleShort: string | null
    productVariantURL: string
    supplier: { name: string }
    media: Array<{ uri: string; type: HMDBMediaType; priority: number }>
    agreements: Array<{ rank: number; postTitle: string | null }>
  }>
}
